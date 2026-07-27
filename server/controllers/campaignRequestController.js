const asyncHandler = require('express-async-handler')
const User = require('../models/userModel')
const CampaignRequest = require('../models/campaignRequestModel')

// @desc Get user campaign requests
// @route GET /api/campaign-requests
// @access Private
const getCampaignRequests = asyncHandler(async (req,res)=>{
  // get user using id and token
  const user = await User.findById(req.user.id)

  if(!user){
    res.status(400)
    throw new Error('User not found')
  }

  const campaignRequests = await CampaignRequest.find({user:req.user.id})

  res.status(200).json(campaignRequests)
})

// @desc Get a campaign request
// @route GET /api/campaign-requests/:id
// @access Private
const getCampaignRequest = asyncHandler(async (req,res)=>{
  // get user using id and token
  const user = await User.findById(req.user.id)
  if(!req.user){
    res.status(400)
    throw new Error('User not found')
  }

  const campaignRequest = await CampaignRequest.findById(req.params.id)

  if(!campaignRequest){
    res.status(404)
    throw new Error('Campaign request not found')
  }

  if(campaignRequest.user.toString() !== req.user.id){
    res.status(401)
    throw new Error('Not authorized')
  }

  res.status(200).json(campaignRequest)
})

// @desc Create a new campaign request
// @route POST /api/campaign-requests
// @access Private
const createCampaignRequest = asyncHandler(async (req,res)=>{
  const {customerName, budget, adType, startDate, endDate} = req.body

  if(!customerName || !budget || !adType || !startDate || !endDate){
    res.status(400)
    throw new Error('Please add customer name, budget, ad type, start date, and end date')
  }

  // get user using id and token
  const user = await User.findById(req.user.id)

  if(!user){
    res.status(400)
    throw new Error('User not found')
  }

  const campaignRequest = await CampaignRequest.create({
    customerName,
    budget,
    adType,
    startDate,
    endDate,
    user: req.user.id,
    status: 'draft'
  })

  res.status(201).json(campaignRequest)
})

// @desc Delete user campaign request
// @route DELETE /api/campaign-requests/:id
// @access Private
const deleteCampaignRequest = asyncHandler(async (req,res)=>{
  // get user using id and token
  const user = await User.findById(req.user.id)
  if(!req.user){
    res.status(400)
    throw new Error('User not found')
  }

  const campaignRequest = await CampaignRequest.findById(req.params.id)

  if(!campaignRequest){
    res.status(404)
    throw new Error('Campaign request not found')
  }

  if(campaignRequest.user.toString() !== req.user.id){
    res.status(401)
    throw new Error('Not authorized')
  }

  await campaignRequest.deleteOne({id: campaignRequest.id})

  res.status(200).json({success: 'true'})
})

// @desc Update user campaign request
// @route PUT /api/campaign-requests/:id
// @access Private
const updateCampaignRequest = asyncHandler(async (req,res)=>{
  // get user using id and token
  const user = await User.findById(req.user.id)
  if(!req.user){
    res.status(400)
    throw new Error('User not found')
  }

  const campaignRequest = await CampaignRequest.findById(req.params.id)

  if(!campaignRequest){
    res.status(404)
    throw new Error('Campaign request not found')
  }

  if(campaignRequest.user.toString() !== req.user.id){
    res.status(401)
    throw new Error('Not authorized')
  }

  const updatedCampaignRequest = await CampaignRequest.findByIdAndUpdate(req.params.id, req.body,{new:true})

  res.status(200).json(updatedCampaignRequest)
})


module.exports = {
  createCampaignRequest,
  getCampaignRequests,
  getCampaignRequest,
  deleteCampaignRequest,
  updateCampaignRequest,
}
