const http = require('http');

function makeRequest(options, postData = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          data: JSON.parse(data)
        });
      });
    });

    req.on('error', (err) => { reject(err); });

    if (postData) {
      req.write(JSON.stringify(postData));
    }
    req.end();
  });
}

async function runTests() {
  console.log('--- STARTING PROGRAMMATIC API VERIFICATION ---');

  // Test 1: Empty Form Submission
  try {
    const res1 = await makeRequest({
      hostname: 'localhost',
      port: 3000,
      path: '/api/contact',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, {});
    
    console.log('\n[Test 1] Empty Contact Submission:');
    console.log(`Status: ${res1.statusCode} (Expected: 400)`);
    console.log('Response Error Fields:', res1.data.fields);
  } catch (err) {
    console.error('[Test 1] Failed:', err.message);
  }

  // Test 2: Invalid Email Submission
  try {
    const res2 = await makeRequest({
      hostname: 'localhost',
      port: 3000,
      path: '/api/contact',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, { name: 'Alice Smith', email: 'alice-invalid-email', message: 'Hello!' });
    
    console.log('\n[Test 2] Invalid Email Submission:');
    console.log(`Status: ${res2.statusCode} (Expected: 400)`);
    console.log('Response Error Fields:', res2.data.fields);
  } catch (err) {
    console.error('[Test 2] Failed:', err.message);
  }

  // Test 3: Successful Contact Submission
  let submissionId = null;
  try {
    const res3 = await makeRequest({
      hostname: 'localhost',
      port: 3000,
      path: '/api/contact',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, { name: 'Alice Smith', email: 'alice@example.com', message: 'This is a test message from verification script.' });
    
    console.log('\n[Test 3] Successful Contact Submission:');
    console.log(`Status: ${res3.statusCode} (Expected: 200)`);
    console.log('Success Response:', res3.data);
    if (res3.data && res3.data.data) {
      submissionId = res3.data.data.id;
    }
  } catch (err) {
    console.error('[Test 3] Failed:', err.message);
  }

  // Test 4: Invalid Admin Login
  try {
    const res4 = await makeRequest({
      hostname: 'localhost',
      port: 3000,
      path: '/api/admin/login',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, { username: 'admin', password: 'wrongpassword' });
    
    console.log('\n[Test 4] Invalid Admin Login:');
    console.log(`Status: ${res4.statusCode} (Expected: 401)`);
    console.log('Response Data:', res4.data);
  } catch (err) {
    console.error('[Test 4] Failed:', err.message);
  }

  // Test 5: Valid Admin Login
  let cookieHeader = null;
  try {
    const res5 = await makeRequest({
      hostname: 'localhost',
      port: 3000,
      path: '/api/admin/login',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, { username: 'admin', password: 'admin123' });
    
    console.log('\n[Test 5] Valid Admin Login:');
    console.log(`Status: ${res5.statusCode} (Expected: 200)`);
    console.log('Response Data:', res5.data);
    
    const cookies = res5.headers['set-cookie'];
    if (cookies && cookies.length > 0) {
      cookieHeader = cookies[0].split(';')[0];
      console.log('Cookie acquired:', cookieHeader.substring(0, 25) + '...');
    }
  } catch (err) {
    console.error('[Test 5] Failed:', err.message);
  }

  // Test 6: Retrieve Messages with Cookie
  if (cookieHeader) {
    try {
      const res6 = await makeRequest({
        hostname: 'localhost',
        port: 3000,
        path: '/api/admin/messages',
        method: 'GET',
        headers: { 'Cookie': cookieHeader }
      });
      
      console.log('\n[Test 6] Retrieve Submissions (Authenticated):');
      console.log(`Status: ${res6.statusCode} (Expected: 200)`);
      console.log('Number of Messages Found:', res6.data.data ? res6.data.data.length : 0);
      if (res6.data.data && res6.data.data.length > 0) {
        console.log('Sample Message:', res6.data.data[0]);
      }
    } catch (err) {
      console.error('[Test 6] Failed:', err.message);
    }
  } else {
    console.log('\n[Test 6] Skipped: No auth cookie acquired.');
  }

  console.log('\n--- VERIFICATION COMPLETED ---');
}

runTests();
