const mongoose = require('mongoose')

const campaignRequestSchema = mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User',
  },
  customerName: {
    type: String,
    required: [true, 'Please add a customer name'],
  },
  budget: {
    type: Number,
    required: [true, 'Please add a budget'],
  },
  adType: {
    type: String,
    required: [true, 'Please select an ad type'],
    enum: ['Search', 'Display', 'Video', 'Shopping', 'Social'],
  },
  startDate: {
    type: Date,
    required: [true, 'Please add a start date'],
  },
  endDate: {
    type: Date,
    required: [true, 'Please add an end date'],
  },
  status: {
    type: String,
    required: true,
    default: 'draft',
  },
}, {
  timestamps: true,
})

module.exports = mongoose.model('CampaignRequest', campaignRequestSchema)
