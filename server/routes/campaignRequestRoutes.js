const express = require('express')
const router = express.Router()
const {getCampaignRequests, createCampaignRequest, getCampaignRequest, updateCampaignRequest, deleteCampaignRequest} = require('../controllers/campaignRequestController')
const {protect}  = require('../middleware/authMiddleware')

// Re-route into noteRouter
const noteRouter = require('./noteRoutes');
router.use('/:campaignRequestId/notes', noteRouter)

router.route('/').get(protect, getCampaignRequests).post(protect, createCampaignRequest)
router.route('/:id').get(protect, getCampaignRequest).put(protect, updateCampaignRequest).delete(protect, deleteCampaignRequest)

module.exports = router
