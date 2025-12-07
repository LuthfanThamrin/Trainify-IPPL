const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

console.log('🔑 API Key:', process.env.GEMINI_API_KEY?.substring(0, 20) + '...');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function testAPI() {
  try {
    console.log('\n🧪 Testing Gemini API...\n');
    
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });
    const result = await model.generateContent('Say hello');
    const text = result.response.text();
    
    console.log('✅ API KEY VALID!');
    console.log('📝 Response:', text);
    console.log('\n🎉 Backend siap dipakai!\n');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.log('\n💡 Troubleshooting:');
    console.log('   1. Pastikan API key benar');
    console.log('   2. Cek di: https://aistudio.google.com/app/apikey');
    console.log('   3. Bikin API key baru kalau perlu\n');
  }
}

testAPI();