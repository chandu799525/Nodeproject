const User = require("../models/User");
const bcrypt = require("bcrypt");

const addUser = async (req, res) => {
    const { name, password } = req.body;

    const existingUser = await User.findOne({ name });

    if (existingUser) {
        return res.status(400).json({
            message: "User already exists"
        });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
        name,
        password: hashedPassword,
        todos: []
    });

    res.status(201).json({
        message: "user added successfully",
        user: {
            id: user._id,
            name: user.name,
        }
    });
};

const getUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select("-password");

        if (!user) {
            return res.status(404).json({
                message: "user not found"
            })
        }

        res.status(200).json(user);
    
    } catch (error) {
        res.status(400).json({
            message: "invalid user ID"
        });
    }
};

const updateUser = async (req, res) => {
    try {
        const { name, password } = req.body;

        const user = await User.findByIdAndUpdate(
            req.params.id,
            {
                name,
                password
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            message: "User updated",
            user
        });

    } catch (error) {
        res.status(404).json({
            message: "Invalid user ID"
        });
    }
};

const deleteUser = async (req, res) => {
    try {
        const user = await User.findByIdAndDelete(req.params.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            message: "User deleted",
            user
        });

    } catch (error) {
        res.status(404).json({
            message: "Invalid user ID"
        });
    }
};

const getUsers = async (req, res) => {
    try {
        const users = await User.find().select("-password");

        res.status(200).json(users);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const patchUser = async (req, res) => {
    try {
        const user = await User.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            message: "User updated",
            user
        });
    } catch (error) {
        res.status(400).json({
            message: "Invalid user ID"
        });
    }
};

const addTodo = async (req, res) => {
    try {
        const { title } = req.body;

        const user = await User.findById(req.params.userId);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        user.todos.push({
            title,
            completed: false
        });

        await user.save();

        const todo = user.todos[user.todos.length - 1];

        res.status(201).json({
            message: "Todo added",
            todo
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const getTodos = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json(user.todos);

    } catch (error) {
        res.status(400).json({
            message: "Invalid user ID"
        });
    }
};

const getTodo = async (req, res) => {
    try {
        const user = await User.findById(req.params.userId);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const todo = user.todos.id(req.params.todoId);

        if (!todo) {
            return res.status(404).json({
                message: "Todo not found"
            });
        }

        res.status(200).json(todo);

    }   catch (error) {
        res.status(400).json({
            message: "Invalid user ID"
        });
    }
};

const updateTodo = async (req, res) => {
    try {
        const {title, completed} = req.body;

        const user = await User.findById(req.params.userId);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const todo = user.todos.id(req.params.todoId);

        if (!todo) {
            return res.status(404).json({
                message: "Todo not found"
            });
        }

        todo.title = title;
        todo.completed = completed;

        await user.save();

        res.status(200).json({
            message: "Todo updated",
            todo
        });
    } catch (error) {
        res.status(400).json({
            message: "Invalid ID"
        });
    }
}

const patchTodo = async (req, res) => {
    try {
        const user = await User.findById(req.params.userId);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const todo = user.todos.id(req.params.todoId);

        if (!todo) {
            return res.status(404).json({
                message: "Todo not found"
            });
        }

        if (req.body.title !== undefined) {
            todo.title = req.body.title;
        }

        if (req.body.completed !== undefined) {
            todo.completed = req.body.completed;
        }

        await user.save();

        res.status(200).json({
            message: "Todo updated",
            todo
        });

    } catch (error) {
        res.status(400).json({
            message: "Invalid ID"
        });
    }
};

const deleteTodo = async (req, res) => {
    try {
        const user = await User.findById(req.params.userId);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const todo = user.todos.id(req.params.todoId);

        if (!todo) {
            return res.status(404).json({
                message: "Todo not found"
            });
        }

        todo.deleteOne();

        await user.save();

        res.status(200).json({
            message: "Todo deleted",
            todo
        });

    } catch (error) {
        res.status(400).json({
            message: "Invalid ID"
        });
    }
};

const getMyTodos = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.userId).select("todos");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            todos: user.todos
        });
    } catch (error) {
        next(error);
    }
};

const addMyTodo = async (req, res, next) => {
    try {
        const { title } = req.body;

        const user = await User.findById(req.user.userId);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        user.todos.push({ title });

        await user.save();

        const newTodo = user.todos[user.todos.length - 1];

        res.status(201).json({
            message: "Todo added successfully",
            todo: newTodo
        });

    } catch (error) {
        next(error);
    }
};

const updateMyTodo = async (req, res, next) => {
    try {
        console.log("Logged-in user ID:", req.user?.userId);
        console.log("Todo ID:", req.params.todoId);
        const user = await User.findById(req.user.userId);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const todo = user.todos.id(req.params.todoId);

        if (!todo) {
            return res.status(404).json({
                message: "Todo not found"
            });
        }

        const { title, completed } = req.body;

        if (title !== undefined) {
            todo.title = title;
        }

        if (completed !==undefined) {
            todo.completed = completed;
        }

        await user.save();

        res.status(200).json({
            message: "Todo updated successfully",
            todo
        });
    } catch (error) {
        next(error);
    }
};

const deleteMyTodo = async (req, res, next) => {
    try {
        console.log("Logged-in user ID:", req.user?.userId);
        console.log("Todo ID:", req.params.todoId);
        const user = await User.findById(req.user.userId);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const todo = user.todos.id(req.params.todoId);

        if (!todo) {
            return res.status(404).json({
                message: "Todo not found"
            });
        }

        todo.deleteOne();

        await user.save();

        res.status(200).json({
            message: "Todo deleted successfully",
            todo
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    addUser,
    getUser,
    getUsers,
    updateUser,
    patchUser,
    deleteUser,
    getTodos,
    getTodo,
    updateTodo,
    patchTodo,
    deleteTodo,
    addTodo,
    getMyTodos,
    addMyTodo,
    updateMyTodo,
    deleteMyTodo
};