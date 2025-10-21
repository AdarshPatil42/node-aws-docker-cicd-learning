const { Post } = require("../models");

class PostService{
    static async createPost(data) {
        return await Post.create(data);
    }

    static async getPost() {
        return await Post.findAll();
    }

    static async getById(id) {
        return await Post.findOne({ where: { id } });
    }

    static async updatePost(data, id) {
        return await Post.update(data, { where: { id } });
    }

    static async deletePost(id) {
        return await Post.destroy({ where: { id } });
    }
}

module.exports = PostService;