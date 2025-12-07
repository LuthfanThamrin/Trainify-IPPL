const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/Database');

const AnalysisHistory = sequelize.define('AnalysisHistory', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'user_id',
  },
  analysisType: {
    type: DataTypes.STRING(10),
    allowNull: false,
    field: 'analysis_type',
  },
  user_data: {
    type: DataTypes.JSONB,
    allowNull: false
  },
  meal_plan: {
    type: DataTypes.JSONB,
    allowNull: false
  },
  exercise_plan: {
    type: DataTypes.JSONB,
    allowNull: false
  },
  body_insight: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  body_analysis: {
    type: DataTypes.JSONB,
    allowNull: true
  },
  has_photos: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  created_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
  }
}, {
  tableName: 'analysis_history',
  timestamps: false,
  freezeTableName: true,
});

module.exports = AnalysisHistory;