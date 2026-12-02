const http = require('http');

function request(options, data) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, headers: res.headers, body: JSON.parse(body) });
        } catch (e) {
          resolve({ status: res.statusCode, headers: res.headers, raw: body });
        }
      });
    });
    req.on('error', reject);
    if (data) {
      req.write(typeof data === 'string' ? data : JSON.stringify(data));
    }
    req.end();
  });
}

async function runTests() {
  console.log('====================================================');
  console.log('🧪 MaintAI Authentication & RBAC Verification Suite');
  console.log('====================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  ✅ PASS: ${message}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${message}`);
      failed++;
    }
  }

  // 1. Production User Login for all 3 roles
  console.log('--- Test 1: Production Login with Unique Credentials ---');
  
  const adminLogin = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/auth/login',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, { email: 'admin@maintai.com', password: 'Admin123!' });

  assert(adminLogin.status === 200 && adminLogin.body.user.role === 'admin', 'Admin login succeeds with role "admin"');
  const adminToken = adminLogin.body.token;

  const techLogin = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/auth/login',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, { email: 'tech.alex@maintai.com', password: 'Tech123!' });

  assert(techLogin.status === 200 && techLogin.body.user.role === 'technician', 'Technician login succeeds with role "technician"');
  const techToken = techLogin.body.token;

  const reqLogin = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/auth/login',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, { email: 'requester@maintai.com', password: 'User123!' });

  assert(reqLogin.status === 200 && reqLogin.body.user.role === 'requester', 'Requester login succeeds with role "requester"');
  const reqToken = reqLogin.body.token;

  // 2. Public Self-Registration role escalation protection
  console.log('\n--- Test 2: Public Registration Role Protection ---');
  const testRegEmail = `test.user.${Date.now()}@maintai.com`;
  const regAttempt = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/auth/register',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, {
    name: 'Privilege Escalation Tester',
    email: testRegEmail,
    password: 'Password123!',
    role: 'admin' // Attempting to self-assign admin role
  });

  assert(regAttempt.status === 201 && regAttempt.body.user.role === 'requester', 
    'Public self-registration strictly forces "requester" role even when role: "admin" is requested');

  // 3. Admin-Only User Creation & Role Assignment
  console.log('\n--- Test 3: Admin-Only User Provisioning ---');
  
  // Requester attempting to create user
  const reqCreateUser = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/auth/users',
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${reqToken}` }
  }, {
    name: 'Unauthorized User',
    email: `rogue.${Date.now()}@maintai.com`,
    password: 'Password123!',
    role: 'technician'
  });
  assert(reqCreateUser.status === 403, 'Requester is blocked (403 Forbidden) from provisioning users');

  // Technician attempting to create user
  const techCreateUser = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/auth/users',
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${techToken}` }
  }, {
    name: 'Unauthorized User',
    email: `rogue2.${Date.now()}@maintai.com`,
    password: 'Password123!',
    role: 'admin'
  });
  assert(techCreateUser.status === 403, 'Technician is blocked (403 Forbidden) from provisioning users');

  // Admin provisioning a new Technician with operational profile
  const newTechEmail = `tech.provisioned.${Date.now()}@maintai.com`;
  const adminCreateTech = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/auth/users',
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` }
  }, {
    name: 'Carlos Mendez',
    email: newTechEmail,
    password: 'TechPassword123!',
    role: 'technician',
    department: 'Electrical Engineering',
    skills: ['Electrical', 'High Voltage', 'Transformers'],
    baseLocation: 'Building D, Substation 2',
    certificationLevel: 'Senior Master',
    hourlyRate: 75
  });

  assert(adminCreateTech.status === 201 && adminCreateTech.body.user.role === 'technician' && adminCreateTech.body.technician !== null,
    'Administrator successfully provisions Technician with auto-created operational profile & skills');

  // 4. Role Update & Admin Demotion Prevention
  console.log('\n--- Test 4: Role Modification & Self-Demotion Prevention ---');
  
  // Non-admin attempting to alter roles
  const reqUpdateRole = await request({
    hostname: 'localhost',
    port: 5000,
    path: `/api/auth/users/${regAttempt.body.user._id}/role`,
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${reqToken}` }
  }, { role: 'admin' });
  assert(reqUpdateRole.status === 403, 'Non-admin is blocked (403 Forbidden) from updating roles');

  // Admin updating a user's role
  const adminUpdateRole = await request({
    hostname: 'localhost',
    port: 5000,
    path: `/api/auth/users/${regAttempt.body.user._id}/role`,
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` }
  }, { role: 'technician', status: 'active' });
  assert(adminUpdateRole.status === 200 && adminUpdateRole.body.user.role === 'technician', 
    'Administrator successfully updates user role to "technician"');

  // Admin attempting to self-demote
  const adminSelfDemote = await request({
    hostname: 'localhost',
    port: 5000,
    path: `/api/auth/users/${adminLogin.body.user._id}/role`,
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` }
  }, { role: 'requester' });
  assert(adminSelfDemote.status === 400, 'Administrator is prevented from self-demotion or self-suspension (400 Bad Request)');

  // 5. Scoped Request Query Access
  console.log('\n--- Test 5: Scoped Ticket Access for Requesters & Technicians ---');
  
  // Requester ticket list
  const reqTickets = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/requests',
    method: 'GET',
    headers: { 'Authorization': `Bearer ${reqToken}` }
  });
  const allReqOwned = reqTickets.body.requests.every(r => (r.requesterId?._id || r.requesterId) === reqLogin.body.user._id);
  assert(reqTickets.status === 200 && allReqOwned, 
    `Requester ticket query strictly scoped to caller's own requests (${reqTickets.body.requests.length} found)`);

  // Technician ticket list
  const techTickets = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/requests',
    method: 'GET',
    headers: { 'Authorization': `Bearer ${techToken}` }
  });
  const myTechId = techLogin.body.user.technicianId || techLogin.body.user.technicianProfile?._id;
  const allTechAssigned = techTickets.body.requests.every(r => (r.assignedTechnicianId?._id || r.assignedTechnicianId) === myTechId);
  assert(techTickets.status === 200 && allTechAssigned, 
    `Technician ticket query strictly scoped to work orders assigned to them (${techTickets.body.requests.length} found)`);

  // Admin ticket list
  const adminTickets = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/requests',
    method: 'GET',
    headers: { 'Authorization': `Bearer ${adminToken}` }
  });
  assert(adminTickets.status === 200 && adminTickets.body.requests.length >= reqTickets.body.requests.length,
    `Admin ticket query accesses global enterprise workload (${adminTickets.body.requests.length} total)`);

  // 6. Role-Restricted Endpoints
  console.log('\n--- Test 6: API Role-Based Authorization Guards ---');

  // Requester accessing Analytics metrics
  const reqAnalytics = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/analytics/metrics',
    method: 'GET',
    headers: { 'Authorization': `Bearer ${reqToken}` }
  });
  assert(reqAnalytics.status === 403, 'Requester accessing Executive Analytics is blocked (403 Forbidden)');

  // Technician accessing Analytics metrics
  const techAnalytics = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/analytics/metrics',
    method: 'GET',
    headers: { 'Authorization': `Bearer ${techToken}` }
  });
  assert(techAnalytics.status === 403, 'Technician accessing Executive Analytics is blocked (403 Forbidden)');

  // Admin accessing Analytics metrics
  const adminAnalytics = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/analytics/metrics',
    method: 'GET',
    headers: { 'Authorization': `Bearer ${adminToken}` }
  });
  assert(adminAnalytics.status === 200 && adminAnalytics.body.success === true, 
    'Admin accessing Executive Analytics succeeds (200 OK)');

  // Requester attempting to update status
  if (reqTickets.body.requests.length > 0) {
    const ticketId = reqTickets.body.requests[0]._id;
    const reqUpdateStatus = await request({
      hostname: 'localhost',
      port: 5000,
      path: `/api/requests/${ticketId}/status`,
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${reqToken}` }
    }, { status: 'completed' });
    assert(reqUpdateStatus.status === 403, 'Requester attempting to alter request status is blocked (403 Forbidden)');
  }

  // 7. Schedule Scoping
  console.log('\n--- Test 7: Technician Schedule Scoping ---');
  const techSchedules = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/schedules',
    method: 'GET',
    headers: { 'Authorization': `Bearer ${techToken}` }
  });
  const allTechSchedules = techSchedules.body.schedules.every(s => (s.technicianId?._id || s.technicianId) === myTechId);
  assert(techSchedules.status === 200 && allTechSchedules,
    `Technician schedule query returns only slots assigned to caller (${techSchedules.body.schedules.length} found)`);

  // 8. Granular Work Order Lifecycle & Access Tests
  console.log('\n--- Test 8: Deep Work Order Isolation & Action Guards ---');
  
  // Find a ticket assigned to Alex Rivera (our logged-in tech)
  const myAssignedTicket = techTickets.body.requests[0];
  // Find a ticket NOT assigned to Alex Rivera
  const otherTicket = adminTickets.body.requests.find(r => {
    const assignedId = r.assignedTechnicianId?._id || r.assignedTechnicianId;
    return assignedId && assignedId !== myTechId;
  });

  if (myAssignedTicket) {
    // Tech updating own task status
    const updateOwn = await request({
      hostname: 'localhost',
      port: 5000,
      path: `/api/requests/${myAssignedTicket._id}/status`,
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${techToken}` }
    }, { status: 'In Progress', notes: 'Diagnosing hardware failure on site.' });
    assert(updateOwn.status === 200, 'Technician can update status of their assigned work order');
  }

  if (otherTicket) {
    // Tech attempting to update someone else's task
    const updateOther = await request({
      hostname: 'localhost',
      port: 5000,
      path: `/api/requests/${otherTicket._id}/status`,
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${techToken}` }
    }, { status: 'Completed', notes: 'Illegitimate update attempt' });
    assert(updateOther.status === 403, 'Technician blocked (403) from updating work order assigned to another technician');

    // Tech attempting to view someone else's task detail
    const viewOther = await request({
      hostname: 'localhost',
      port: 5000,
      path: `/api/requests/${otherTicket._id}`,
      method: 'GET',
      headers: { 'Authorization': `Bearer ${techToken}` }
    });
    assert(viewOther.status === 403, 'Technician blocked (403) from accessing request details of another technician');
  }

  // Requester attempting priority override
  const reqOverride = await request({
    hostname: 'localhost',
    port: 5000,
    path: `/api/requests/${adminTickets.body.requests[0]._id}/override-priority`,
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${reqToken}` }
  }, { newPriority: 'Critical', reason: 'Self escalation' });
  assert(reqOverride.status === 403, 'Requester blocked (403) from overriding priority');

  // Technician attempting technician assignment
  const techAssign = await request({
    hostname: 'localhost',
    port: 5000,
    path: `/api/requests/${adminTickets.body.requests[0]._id}/assign`,
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${techToken}` }
  }, { technicianId: myTechId });
  assert(techAssign.status === 403, 'Technician blocked (403) from assigning technicians');

  console.log('\n====================================================');
  console.log(`Summary: ${passed} PASSED, ${failed} FAILED`);
  console.log('====================================================\n');
}

runTests().catch(console.error);
