const User = require('../models/user-model');
const Organization = require('../models/organization-model'); 
const jwt = require('jsonwebtoken');   
const bcryptjs = require('bcryptjs');
const {userRegisterValidationSchema, userLoginValidationSchema} = require('../validators/user-validator');
const userCltr = {};

userCltr.register = async (req, res) => {
    const body = req.body;
    const { error, value } = userRegisterValidationSchema.validate(body, { abortEarly: false });
    if (error) {
        return res.status(400).json({ error: error.details.map(err => err.message) });
    }
    try {
        const userPresentWithEmail = await User.findOne({ email: value.email });
        if (userPresentWithEmail) {
            return res.status(400).json({ error: 'email already taken' });
        }
        const usersCount = await User.countDocuments();
        const user = new User(value);
        const salt = await bcryptjs.genSalt(10);
        user.password = await bcryptjs.hash(user.password, salt);
        if (usersCount === 0) {
            user.role = 'admin';
        } else if (req.body.orgName) {
            user.role = 'manager';
        } else {
            user.role = 'member';
        }
        await user.save();

        if (req.body.orgName) {
            const newOrg = await Organization.create({
                name: req.body.orgName,
                managerId: user._id,
                members: [user._id]
            });
            user.organizationId = newOrg._id;
            await user.save();
        }
        res.status(201).json(user);

    } catch (error) {
        console.log(error);
        res.status(500).json({ error: 'something went wrong!!!' });
    }
};
userCltr.login = async(req,res)=>{
    const body = req.body;
    const {error, value} = userLoginValidationSchema.validate(body, { abortEarly: false});//verify form data
    if(error){
        return res.status(400).json({ error: error.details.map(err => err.message)});
    }
    const userPresent = await User.findOne({ email: value.email});
    if(!userPresent){
        return res.status(400).json({ error: 'invalid email'});//1
    }
    const isPasswordMatch = await bcryptjs.compare(value.password, userPresent.password);
    if(!isPasswordMatch){ 
        return res.status(400).json({error: 'invalid password'});//2
    }
    //if the both 1 and 2 //email and password is correcct we generate token by using sign method
    //generate a jwt & send the jwt
    const tokenData = { userId: userPresent.id, role: userPresent.role};
    const token = jwt.sign(tokenData, process.env.JWT_SECRET, { expiresIn: '7d'});
    res.json({ token: token});   
}
userCltr.account = async(req,res) => {
    try{
        const user = await User.findById(req.userId).select('-password');//if we need only particular data remove in object by using select method we can leaving that we get other data
        res.json(user);
    }catch(err){
        console.log(err);
        res.status(500).json({error: "Something went wrong"});
    }
}
userCltr.updateProfile = async (req, res) => {
    try {
        const user = await User.findById(req.userId);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        if (req.body.email && req.body.email !== user.email) {
            const emailTaken = await User.findOne({ email: req.body.email });
            if (emailTaken) {
                return res.status(400).json({ error: 'email already taken' });
            }
            user.email = req.body.email;
        }

        if (req.body.username) {
            user.username = req.body.username;
        }

        if (req.body.password && req.body.password.trim().length > 0) {
            const salt = await bcryptjs.genSalt(10);
            user.password = await bcryptjs.hash(req.body.password, salt);
        }

        await user.save();
        const updated = await User.findById(req.userId).select('-password');
        res.json(updated);
    } catch (err) {
        console.log(err);
        res.status(500).json({ error: 'Something went wrong' });
    }
}

userCltr.uploadAvatar = async (req, res) => {
    try {
        if (!req.file || !req.file.path) {
            return res.status(400).json({ error: 'No image uploaded' });
        }
        const user = await User.findByIdAndUpdate(
            req.userId,
            { avatarUrl: req.file.path },
            { returnDocument: 'after' }
        ).select('-password');
        res.json(user);
    } catch (err) {
        console.log(err);
        res.status(500).json({ error: 'Avatar upload failed' });
    }
}
userCltr.list = async(req, res) => {
    try{
        const users = await User.find().select('-password');
        res.json(users);
    }catch(err){
        console.log(err);
        res.status(500).json({error: 'something went wrong'})
    }
}
userCltr.remove = async(req, res) => {
    const id = req.params.id;
    if(id == req.userId) {
        return res.status(400).json({error: 'admin cannot delete his own account'});
    }
}

userCltr.updateUser = async (req, res) => {
    try {
        const userId = req.params.id;
        const { username, email } = req.body;

        if (!username || username.trim() === "") {
            return res.status(400).json({ error: 'Username is required' });
        }

        if (!email || email.trim() === "") {
            return res.status(400).json({ error: 'Email is required' });
        }

        // Check if email is already taken by another user
        if (email) {
            const existingUser = await User.findOne({ email: email, _id: { $ne: userId } });
            if (existingUser) {
                return res.status(400).json({ error: 'Email already taken' });
            }
        }

        const updatedUser = await User.findByIdAndUpdate(
            userId,
            { username: username.trim(), email: email.trim() },
            { new: true }
        ).select('-password');

        if (!updatedUser) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json({ message: 'User updated successfully', user: updatedUser });
    } catch (err) {
        console.log(err);
        res.status(500).json({ error: 'Unable to update user' });
    }
}

module.exports = userCltr;
