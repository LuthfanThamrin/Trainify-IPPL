const User = require('./User');
const AnalysisHistory = require('./AnalysisHistory');

// Define associations
User.hasMany(AnalysisHistory, {
  foreignKey: 'userId',
  as: 'analysisHistory'
});

AnalysisHistory.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user'
});

module.exports = {
  User,
  AnalysisHistory
};