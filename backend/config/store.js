const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { isUsingMongo } = require('./db');

const dataDir = path.join(__dirname, '../data');

function generateId() {
  return crypto.randomBytes(12).toString('hex');
}

class QueryChain {
  constructor(data, collectionName, store) {
    this.data = data;
    this.collectionName = collectionName;
    this.store = store;
    this._sortObj = null;
    this._limitVal = null;
    this._skipVal = 0;
    this._populates = [];
  }

  sort(sortObj) {
    this._sortObj = sortObj;
    return this;
  }

  limit(limitVal) {
    this._limitVal = limitVal;
    return this;
  }

  skip(skipVal) {
    this._skipVal = skipVal;
    return this;
  }

  populate(field, select) {
    this._populates.push({ field, select });
    return this;
  }

  _applySort(arr) {
    if (!this._sortObj) return arr;
    return [...arr].sort((a, b) => {
      for (const [key, dir] of Object.entries(this._sortObj)) {
        const valA = a[key];
        const valB = b[key];
        if (valA === undefined && valB === undefined) continue;
        if (valA === undefined) return 1;
        if (valB === undefined) return -1;
        const compareA = valA instanceof Date ? valA.getTime() : valA;
        const compareB = valB instanceof Date ? valB.getTime() : valB;
        if (compareA < compareB) return dir === -1 ? 1 : -1;
        if (compareA > compareB) return dir === -1 ? -1 : 1;
      }
      return 0;
    });
  }

  async _resolvePopulate(item) {
    if (!item) return item;
    const cloned = { ...item };
    for (const pop of this._populates) {
      const field = pop.field;
      const refVal = cloned[field];
      if (!refVal) continue;

      let targetCollection = null;
      if (field === 'userId' || field === 'requesterId' || field === 'recipient' || field === 'user' || field === 'overriddenBy') {
        targetCollection = 'users';
      } else if (field === 'technician' || field === 'assignedTechnicianId') {
        targetCollection = 'technicians';
      } else if (field === 'equipmentId' || field === 'equipment') {
        targetCollection = 'equipment';
      } else if (field === 'request' || field === 'requestId') {
        targetCollection = 'maintenancerequests';
      }

      if (targetCollection) {
        const targetStore = this.store.getCollection(targetCollection);
        if (Array.isArray(refVal)) {
          cloned[field] = await Promise.all(
            refVal.map(id => targetStore.findById(id))
          );
        } else {
          const found = await targetStore.findById(refVal);
          if (found) {
            cloned[field] = found;
          }
        }
      }
    }
    return cloned;
  }

  async exec() {
    let result = Array.isArray(this.data) ? [...this.data] : (this.data ? { ...this.data } : null);

    if (Array.isArray(result)) {
      result = this._applySort(result);
      if (this._skipVal > 0) {
        result = result.slice(this._skipVal);
      }
      if (this._limitVal !== null && this._limitVal > 0) {
        result = result.slice(0, this._limitVal);
      }
      return Promise.all(result.map(item => this._resolvePopulate(item)));
    } else if (result) {
      return this._resolvePopulate(result);
    }
    return result;
  }

  then(resolve, reject) {
    return this.exec().then(resolve, reject);
  }
}

class EmbeddedCollection {
  constructor(name, globalStore) {
    this.name = name.toLowerCase();
    this.filePath = path.join(dataDir, `${this.name}.json`);
    this.globalStore = globalStore;
    this._init();
  }

  _init() {
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    if (!fs.existsSync(this.filePath)) {
      fs.writeFileSync(this.filePath, JSON.stringify([], null, 2), 'utf8');
    }
  }

  _read() {
    try {
      if (!fs.existsSync(this.filePath)) return [];
      const content = fs.readFileSync(this.filePath, 'utf8');
      return JSON.parse(content || '[]');
    } catch (err) {
      console.error(`Error reading ${this.name} JSON file:`, err);
      return [];
    }
  }

  _write(data) {
    try {
      fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2), 'utf8');
    } catch (err) {
      console.error(`Error writing ${this.name} JSON file:`, err);
    }
  }

  _match(doc, query = {}) {
    if (!query || Object.keys(query).length === 0) return true;

    for (const [key, value] of Object.entries(query)) {
      if (key === '$or' && Array.isArray(value)) {
        const matchesOr = value.some(condition => this._match(doc, condition));
        if (!matchesOr) return false;
        continue;
      }

      if (key === '$and' && Array.isArray(value)) {
        const matchesAnd = value.every(condition => this._match(doc, condition));
        if (!matchesAnd) return false;
        continue;
      }

      const docVal = doc[key];

      if (value && typeof value === 'object' && !Array.isArray(value) && !(value instanceof RegExp)) {
        if ('$in' in value && Array.isArray(value.$in)) {
          if (!value.$in.includes(docVal)) return false;
          continue;
        }
        if ('$nin' in value && Array.isArray(value.$nin)) {
          if (value.$nin.includes(docVal)) return false;
          continue;
        }
        if ('$ne' in value) {
          if (docVal === value.$ne) return false;
          continue;
        }
        if ('$gt' in value) {
          if (!(docVal > value.$gt)) return false;
          continue;
        }
        if ('$gte' in value) {
          if (!(docVal >= value.$gte)) return false;
          continue;
        }
        if ('$lt' in value) {
          if (!(docVal < value.$lt)) return false;
          continue;
        }
        if ('$lte' in value) {
          if (!(docVal <= value.$lte)) return false;
          continue;
        }
        if ('$regex' in value) {
          const reg = new RegExp(value.$regex, value.$options || 'i');
          if (!reg.test(String(docVal || ''))) return false;
          continue;
        }
      }

      if (value instanceof RegExp) {
        if (!value.test(String(docVal || ''))) return false;
        continue;
      }

      if (docVal !== value) {
        if (key === '_id' && String(docVal) === String(value)) {
          continue;
        }
        return false;
      }
    }

    return true;
  }

  find(query = {}) {
    const all = this._read();
    const filtered = all.filter(item => this._match(item, query));
    return new QueryChain(filtered, this.name, this.globalStore);
  }

  findOne(query = {}) {
    const all = this._read();
    const found = all.find(item => this._match(item, query));
    return new QueryChain(found || null, this.name, this.globalStore);
  }

  findById(id) {
    if (!id) return new QueryChain(null, this.name, this.globalStore);
    const all = this._read();
    const found = all.find(item => String(item._id) === String(id));
    return new QueryChain(found || null, this.name, this.globalStore);
  }

  async create(doc) {
    const all = this._read();
    const now = new Date().toISOString();
    
    if (Array.isArray(doc)) {
      const createdItems = doc.map(d => ({
        _id: d._id || generateId(),
        ...d,
        createdAt: d.createdAt || now,
        updatedAt: d.updatedAt || now
      }));
      all.push(...createdItems);
      this._write(all);
      return createdItems;
    }

    const newItem = {
      _id: doc._id || generateId(),
      ...doc,
      createdAt: doc.createdAt || now,
      updatedAt: doc.updatedAt || now
    };
    all.push(newItem);
    this._write(all);
    return newItem;
  }

  async insertMany(docs) {
    return this.create(docs);
  }

  async findByIdAndUpdate(id, update, options = { new: true }) {
    const all = this._read();
    const index = all.findIndex(item => String(item._id) === String(id));
    if (index === -1) return null;

    let existing = all[index];
    let updatedDoc;

    if (update.$set || update.$push || update.$inc || update.$pull) {
      updatedDoc = { ...existing };
      if (update.$set) {
        Object.assign(updatedDoc, update.$set);
      }
      if (update.$inc) {
        for (const [key, amount] of Object.entries(update.$inc)) {
          updatedDoc[key] = (Number(updatedDoc[key]) || 0) + Number(amount);
        }
      }
      if (update.$push) {
        for (const [key, val] of Object.entries(update.$push)) {
          if (!Array.isArray(updatedDoc[key])) updatedDoc[key] = [];
          updatedDoc[key].push(val);
        }
      }
    } else {
      updatedDoc = {
        ...existing,
        ...update
      };
    }

    updatedDoc.updatedAt = new Date().toISOString();
    all[index] = updatedDoc;
    this._write(all);

    return options.new !== false ? updatedDoc : existing;
  }

  async findByIdAndDelete(id) {
    const all = this._read();
    const index = all.findIndex(item => String(item._id) === String(id));
    if (index === -1) return null;
    const removed = all.splice(index, 1)[0];
    this._write(all);
    return removed;
  }

  async deleteMany(query = {}) {
    const all = this._read();
    const remaining = all.filter(item => !this._match(item, query));
    const deletedCount = all.length - remaining.length;
    this._write(remaining);
    return { deletedCount };
  }

  async countDocuments(query = {}) {
    const all = this._read();
    if (!query || Object.keys(query).length === 0) return all.length;
    return all.filter(item => this._match(item, query)).length;
  }
}

class GlobalStore {
  constructor() {
    this.collections = new Map();
  }

  getCollection(name) {
    const key = name.toLowerCase();
    if (!this.collections.has(key)) {
      this.collections.set(key, new EmbeddedCollection(key, this));
    }
    return this.collections.get(key);
  }
}

const storeInstance = new GlobalStore();

// Wrapper that checks if Mongo is running; if yes, proxies to mongoose model, otherwise uses embedded collection
function getModel(name, mongooseModel) {
  return new Proxy({}, {
    get(target, prop) {
      if (isUsingMongo() && mongooseModel) {
        return mongooseModel[prop].bind(mongooseModel);
      }
      const col = storeInstance.getCollection(name);
      if (typeof col[prop] === 'function') {
        return col[prop].bind(col);
      }
      return col[prop];
    }
  });
}

module.exports = {
  getModel,
  storeInstance
};
