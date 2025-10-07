
const express = require('express');
const mongoose = require('mongoose');

mongoose.connect("mongodb://localhost:27017/mydatabase")
    .then(() => console.log("Connected to MongoDB"))
    .catch(err => console.error("MongoDB connection error:", err));

//model
const User = mongoose.model("User", {
    name: String,
    age: Number
});

//make object/instance express
const app = express();

//Middleware/perantara request user dan express. membaca body post
app.use(express.json());


app.get('/', (req, res) => {
    res.json({message: 'Welcome to my Express API!'});
});

// GET all users
app.get('/all/users', async (req, res) => {
    const users = await User.find();
    res.json(users);
});

//GET user with pagination limit
app.get('/users', async(req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 5;
        const skip = (page - 1) * limit;

        const totalUsers = await User.countDocuments();
        const users = await User.find().skip(skip).limit(limit);
        const totalPages = Math.ceil(totalUsers / limit);

        res.json({
            success: true,
            pagination: {
                currentPage: page,
                totalPages,
                totalUsers,
                limit,
                hasNextPage: page < totalPages,
                hasPrevPage: page > 1
            },
            data: users
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching users',
            error: error.message
        });
    }
});

app.post('/users', async (req, res) => {
    const userData = new User({
        name: req.body.name,
        age: req.body.age
    });

    await userData.save();

    res.json({
        message: "User created successfully",
        data: userData
    });
});

app.put("/users/:id", async(req, res) => {
    try {
        const id = req.params.id
        const updateData = req.body; //databaru dari body
        const updatedUser = await User.findByIdAndUpdate(id, updateData, { new: true });
        if(!updatedUser) {
            return res.status(404).json({ message: "User not found" });
        }

        res.json({
            message: "User updated successfully",
            data: updatedUser
        });
    } catch (error) {
        res.status(500).json({ 
            message: "Error updateing user", 
            error: error.message
        });
    }
});

app.delete('/users/:id', async (req, res) => {
    try {
        const id = req.params.id;
        const deletedUser = await User.findByIdAndDelete(id);
        if(!deletedUser) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.json({
            message: 'User deleted successfully',
            deletedUser
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
})


app.listen(3000, () => {
    console.log('Server running at http://localhost:3000');
});