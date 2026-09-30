const axios = require('axios');

async function testApi() {
  const res = await axios.get('http://localhost:5000/api/quests');
  console.log('Status:', res.status);
  console.log('Data:', JSON.stringify(res.data, null, 2));
}

testApi();
