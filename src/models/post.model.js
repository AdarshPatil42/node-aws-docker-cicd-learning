const { DataTypes } = require('sequelize');
const sequelize = require('../config/db_connection');
const commonAttributes = require('./utils/commonAttributes');

const Post = sequelize.define('posts', {
  id: {
    type: DataTypes.UUID,
    primaryKey: true,
    defaultValue: DataTypes.UUIDV4,
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  content: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  ...commonAttributes(),
});

module.exports = Post;
