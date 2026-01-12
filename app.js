const express = require("express");
require("dotenv").config();
const morgan = require("morgan");
const mongoose = require("mongoose");
const User = require("./models/User.model");
const Recipe = require("./models/Recipe.model");

const app = express();

// MIDDLEWARE
app.use(morgan("dev"));
app.use(express.static("public"));
app.use(express.json());

// Iteration 1 - Connect to MongoDB
// DATABASE CONNECTION
mongoose
  .connect(process.env.DB_URI)
  .then((x) => {
    console.log("Connected to DB", `"${x.connections[0].name}"`);
  })
  .catch((e) => {
    console.log("There was an error connecting to DB", e);
  });

// ROUTES
//  GET  / route
app.get("/", (req, res) => {
  res.send("<h1>Lab | Express Mongoose Recipes</h1>");
});

//  Iteration 4 - Create recipe route
app.post("/recipes", async (req, res, next) => {
  const data = req.body;
  try {
    await Recipe.create({
      title: data.title,
      level: data.level,
      ingredients: data.ingredients,
      cuisine: data.cuisine,
      dishType: data.dishType,
      image: data.image,
      duration: data.duration,
      creator: data.userId,
      date: data.date,
    });
    res.status(201).json("Perfect! New recipe added!");
  } catch (e) {
    console.log("There was an error creating the new recipe", e);
    res.status(500).json("There was an error creating the new recipe", e);
  }
});

//  Iteration 5 - Read all recipes
//  GET  /recipes route
app.get("/recipes", async (req, res, next) => {
  try {
    const recipes = await Recipe.find().populate("creator");
    console.log("Accessed all recipes with success!");
    res.status(200).json(recipes);
  } catch (e) {
    console.log(e);
    res.status(500);
  }
});

//  Iteration 6 - Read a single recipe
//  GET  /recipes/:id route
app.get("/recipes/:id", async (req, res, next) => {
  try {
    const response = await Recipe.findById(req.params.id).populate("creator");
    res.status(200).json(response);
  } catch (error) {
    res.status(500).json(error);
  }
});

//  Iteration 7 - Update a single recipe
//  PUT  /recipes/:id route
app.put("/recipes/:id", async (req, res, next) => {
  const data = req.body;
  try {
    const updatedRecipe = await Recipe.findByIdAndUpdate(req.params.id, {
      title: data.title,
      level: data.level,
      ingredients: data.ingredients,
      cuisine: data.cuisine,
      dishType: data.dishType,
      image: data.image,
      duration: data.duration,
      creator: data.userId,
      date: data.date,
    });
    res.status(200).json(updatedRecipe);
  } catch (e) {
    res.status(500).json(e);
  }
});

//  Iteration 8 - Delete a single recipe
//  DELETE  /recipes/:id route
app.delete("/recipes/:id", async (req, res, next) => {
  try {
    await Recipe.findByIdAndDelete(req.params.id);
    res.status(204);
  } catch (error) {
    res.status(500).json(error);
  }
});

//  Iteration 9 - Create a single user
//  POST  /users route
app.post("/users", async (req, res, next) => {
  try {
    const newUser = await User.create({
      email: req.body.email,
      firstName: req.body.firstName,
      lastName: req.body.lastName,
      password: req.body.password,
      image: req.body.image,
    });
    res.status(201).json(newUser);
  } catch (error) {
    res.status(500).json(error);
  }
});

app.get("/users/show-favs/:id", async (req, res, next) => {
  try {
    const foundUser = await User.findById(req.params.id)
      .select({
        firstName: 1,
        favorites: 1,
      })
      .populate("favorites");
    res.status(200).json(foundUser);
  } catch (e) {
    res.status(500).json(e);
  }
});

app.get("/users/:id", async (req, res, next) => {
  try {
    const foundUser = await User.findById(req.params.id);
    res.status(200).json(foundUser);
  } catch (e) {
    res.status(500).json(e);
  }
});

app.patch("/users/:id/add-fav/:recipeId", async (req, res, next) => {
  try {
    const foundUser = await User.findByIdAndUpdate(
      req.params.id,
      {
        $addToSet: { favorites: req.params.recipeId },
      },
      { new: true }
    ).populate("favorites");
    res.status(200).json(foundUser);
  } catch (e) {
    res.status(500).json(e);
  }
});

// Start the server
app.listen(3000, () => console.log("My first app listening on port 3000!"));
