const PostService = require('../services/post.service');
const { successResponse, errorResponse } = require('../shared/generatedResponse');
const logger = require('../shared/logger');
const messages = require('../utils/constants/messages');

const createPost = async(req, res, next)=>{
    try {
        const post = await PostService.createPost(req.body);
        return successResponse(res, 201, messages.POST.CREATED, post);
    } catch (error) {
        logger.error(`Error creating post: ${error.message}`);
        next(error);
    }
}

const getPost = async(req, res, next)=>{
    try {
        const post = await PostService.getPost();
        return successResponse(res, 200, messages.POST.FETCHED, post);
    } catch (error) {
        logger.error(`Error fetching post: ${error.message}`);
        next(error);
    }
}

const getById = async(req, res, next)=>{
    try {
        const post = await PostService.getById(req.params.id);
        return successResponse(res, 200, messages.POST.FETCHED, post);
    } catch (error) {
        logger.error(`Error fetching post: ${error.message}`);
        next(error);
    }
}

const updatePost = async(req, res, next)=>{
    try {
        const post = await PostService.updatePost(req.body, req.params.id);
        return successResponse(res, 200, messages.POST.UPDATED, post);
    } catch (error) {
        logger.error(`Error updating post: ${error.message}`);
        next(error);
    }
}

const deletePost = async(req, res, next)=>{
    try {
        const post = await PostService.deletePost(req.params.id);
        return successResponse(res, 200, messages.POST.DELETED, post);
    } catch (error) {
        logger.error(`Error deleting post: ${error.message}`);
        next(error);
    }
}

module.exports = {
    createPost,
    getPost,
    getById,
    updatePost,
    deletePost
}