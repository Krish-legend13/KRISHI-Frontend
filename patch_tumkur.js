const fs = require('fs');

const files = ['script.js', 'index.html', 'marketplace.html', 'traceability.html', 'auth.html'];

files.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');
    
    // Replace inline english text
    content = content.replace(/Sehore, MP/g, "Tumkur, Karnataka");
    content = content.replace(/Sehore, Madhya Pradesh/g, "Tumkur, Karnataka");
    content = content.replace(/Sehore district/g, "Tumkur district");
    content = content.replace(/Sehore/g, "Tumkur");
    content = content.replace(/MP/g, "Karnataka");

    // Replace Kannada Translations safely inside script.js
    if (file === 'script.js') {
        // location_value
        content = content.replace(/ಸಿಹೋರ್, ಎಂಪಿ/g, "ತುಮಕೂರು, ಕರ್ನಾಟಕ");
        content = content.replace(/ಸಿಹೋರ್, ಮಧ್ಯಪ್ರದೇಶ/g, "ತುಮಕೂರು, ಕರ್ನಾಟಕ");
        content = content.replace(/ಸಿಹೋರ್ ಜಿಲ್ಲೆಯ/g, "ತುಮಕೂರು ಜಿಲ್ಲೆಯ");
        content = content.replace(/ಸಿಹೋರ್/g, "ತುಮಕೂರು");

        // Hindi
        content = content.replace(/सीहोर, एमपी/g, "तुमकुर, कर्नाटक");
        content = content.replace(/सीहोर, मध्य प्रदेश/g, "तुमकुर, कर्नाटक");
        content = content.replace(/सीहोर जिले/g, "तुमकुर जिले");
        content = content.replace(/सीहोर/g, "तुमकुर");

        // Tamil
        content = content.replace(/செஹோர், எம்\.பி\./g, "தும்கூர், கர்நாடகா");
        content = content.replace(/செஹோர், மத்திய பிரதேசம்/g, "தும்கூர், கர்நாடகா");
        content = content.replace(/செஹோர்/g, "தும்கூர்");

        // Telugu
        content = content.replace(/సెహోర్, ఎంపీ/g, "తుమకూరు, కర్ణాటక");
        content = content.replace(/సెహోర్, మధ్యప్రదేశ్/g, "తుమకూరు, కర్ణాటక");
        content = content.replace(/సెహోర్/g, "తుమకూరు");
    }

    fs.writeFileSync(file, content);
    console.log("Patched Tumkur location in " + file);
});
