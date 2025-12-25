const router = require("express").Router();
const Blog = require("../models/BlogModel");
const verifyToken = require("../middleware/verifyToken");
const multer = require("multer");

const storage = multer.diskStorage({
  destination: "uploads",
  filename: (req, file, cb) =>
    cb(null, Date.now() + "-" + file.originalname),
});

const upload = multer({ storage });

router.post("/", verifyToken, upload.single("image"), async (req, res) => {
  const blog = await Blog.create({
    title: req.body.title,
    content: req.body.content,
    image: req.file?.filename,
    author: req.user.id,
  });
  res.json(blog);
});

router.get("/", async (req, res) => {
  res.json(await Blog.find());
});

router.put("/:id", verifyToken, async (req, res) => {
  const blog = await Blog.findById(req.params.id);
  if (blog.author.toString() !== req.user.id)
    return res.status(403).json("Access denied");

  res.json(await Blog.findByIdAndUpdate(req.params.id, req.body, { new: true }));
});

router.delete("/:id", verifyToken, async (req, res) => {
  const blog = await Blog.findById(req.params.id);
  if (blog.author.toString() !== req.user.id)
    return res.status(403).json("Access denied");

  await blog.deleteOne();
  res.json("Deleted");
});

module.exports = router;
