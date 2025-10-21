const express = require('express');
const { createPost, getPost, getById, updatePost, deletePost } = require('../controllers/post.controller');
const router = express.Router();

router.post('/create', createPost);
router.get('/get', getPost);
router.get('/get/:id', getById);
router.put('/update/:id', updatePost);
router.delete('/delete/:id', deletePost);

module.exports = router;