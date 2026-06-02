//const crypto = require('crypto');
const bcryptjs = require('bcryptjs');
//one way hashing algo
async function loginUser(password){
    const hashPassword = '$2b$10$rFZfRYPpShtknYRV1v4hsOjTD4wHb1toO/WEWKTd/oow28e8xGSYe';
    //inner working of  the compare method
    const salt = hashpassword.slice(0,29);//extract the salt
    console.log(salt);
    const newHashPassword = await bcryptjs.hash(password, salt);//generate a new hash from the extracted salt
    if(newHashPassword == hashPassword) {  //if thr newHash and the existing hash mathces 
        console.log('valid');//pass is valid
    }else{
        console.log('invalid');//invalid
    }
    const isMatch = await bcryptjs.compare(password, hashPassword);
    console.log(isMatch);
}
loginUser('secret123');