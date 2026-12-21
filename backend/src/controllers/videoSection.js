const cloudinary = require("cloudinary").v2
const axios = require("axios");
const mongoose = require("mongoose");
const Problem = require("../models/problem");
const SolutionVideo = require("../models/solutionVideo");
const User = require("../models/user");

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_SECRET_KEY
});

const generateUploadSignature = async (req,res) => {
    try{

        const { problemId } = req.params;
        const userId = req.result._id;
        //check if problem exists
        const problem = await Problem.findById(problemId);
        if(!problem){
            return res.status(404).json({
                error:"Problem Doesnt Exists"
            });
        }
        //generate unique public id for video
            const timestamp = Math.round(new Date().getTime() / 1000);
            const publicId = `leetcode-solutions/${problemId}/${userId}_${timestamp}`;
        
        //upload params
        const uploadParams = ({
            timestamp : timestamp,
            public_id : publicId
        });
        //generate signature (security reasons)
        const signature = cloudinary.utils.api_sign_request(
            uploadParams,
            process.env.CLOUDINARY_SECRET_KEY
        );

        res.json({
        signature,
        timestamp,
        public_id: publicId,
        api_key: process.env.CLOUDINARY_API_KEY,
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        upload_url: `https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_CLOUD_NAME}/video/upload`,
        });

    }
   catch (error) {
    console.error('Error generating upload signature:', error);
    res.status(500).json({ error: 'Failed to generate upload credentials' });
  }
}
const saveVideoMetadata = async (req,res) => {
try {
    const {
      problemId,
      cloudinaryPublicId,
      secureUrl,
      duration,
    } = req.body;

    const userId = req.result._id;

    // Verify the upload with Cloudinary
    const cloudinaryResource = await cloudinary.api.resource(
      cloudinaryPublicId,
      { resource_type: 'video' }
    );

    if (!cloudinaryResource) {
      return res.status(400).json({ error: 'Video not found on Cloudinary' });
    }

    // Check if video already exists for this problem and user
    const existingVideo = await SolutionVideo.findOne({
      problemId,
      userId,
      cloudinaryPublicId
    });

    if (existingVideo) {
      return res.status(409).json({ error: 'Video already exists' });
    }

    const thumbnailUrl = cloudinary.url(cloudinaryResource.public_id, {
    resource_type: 'image',  
    transformation: [
    { width: 400, height: 225, crop: 'fill' },
    { quality: 'auto' },
    { start_offset: 'auto' }  
    ],
    format: 'jpg'
    });

    // Create video solution record
    const videoSolution = await SolutionVideo.create({
      problemId,
      userId,
      cloudinaryPublicId,
      secureUrl,
      duration: cloudinaryResource.duration || duration,
      thumbnailUrl
    });

    res.status(201).json({
      message: 'Video solution saved successfully',
      videoSolution: {
        id: videoSolution._id,
        thumbnailUrl: videoSolution.thumbnailUrl,
        duration: videoSolution.duration,
        uploadedAt: videoSolution.createdAt
      }
    });

  } catch (error) {
    console.error('Error saving video metadata:', error);
    res.status(500).json({ error: 'Failed to save video metadata' });
  }
}

const deleteVideo = async (req, res) => {
  try {
    const { problemId } = req.params;
    const userId = req.result._id;

    const video = await SolutionVideo.findOneAndDelete({problemId});
    
    if (!video) {
      return res.status(404).json({ error: 'Video not found' });
    }

    if (video.source !== 'youtube' && video.cloudinaryPublicId) {
      await cloudinary.uploader.destroy(video.cloudinaryPublicId, { resource_type: 'video' , invalidate: true });
    }

    res.json({ message: 'Video deleted successfully' });

  } catch (error) {
    console.error('Error deleting video:', error);
    res.status(500).json({ error: 'Failed to delete video' });
  }
};


// Pull the 11-character video id out of any common YouTube link format
const extractYoutubeId = (url) => {
  if (typeof url !== 'string') return null;
  const match = url.trim().match(
    /^(?:https?:\/\/)?(?:www\.|m\.|music\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/|v\/)|youtu\.be\/|youtube-nocookie\.com\/embed\/)([A-Za-z0-9_-]{11})(?:[?&#\/].*)?$/
  );
  return match ? match[1] : null;
};

const saveYoutubeVideo = async (req, res) => {
  try {
    const { problemId, url } = req.body;
    const userId = req.result._id;

    const youtubeId = extractYoutubeId(url);
    if (!youtubeId) {
      return res.status(400).json({ error: 'Please enter a valid YouTube video link' });
    }

    if (!mongoose.isValidObjectId(problemId)) {
      return res.status(400).json({ error: 'Invalid problem id' });
    }
    const problem = await Problem.findById(problemId);
    if (!problem) {
      return res.status(404).json({ error: 'Problem Doesnt Exists' });
    }

    const watchUrl = `https://www.youtube.com/watch?v=${youtubeId}`;

    // Ask YouTube whether the video exists and may be embedded
    let title = null;
    try {
      const { data } = await axios.get('https://www.youtube.com/oembed', {
        params: { url: watchUrl, format: 'json' },
        timeout: 8000,
      });
      title = data.title;
    } catch (err) {
      const status = err.response?.status;
      if (status === 401 || status === 403) {
        return res.status(400).json({ error: 'This video does not allow embedding. Enable embedding in its YouTube settings.' });
      }
      if (status === 400 || status === 404) {
        return res.status(400).json({ error: 'Video not found. Make sure it is Public or Unlisted.' });
      }
      // YouTube unreachable: save anyway, the player will still try to load it
      console.log('YouTube oEmbed check skipped:', err.message);
    }

    // One video per problem: replace whatever was there before
    const old = await SolutionVideo.findOneAndDelete({ problemId });
    if (old && old.source !== 'youtube' && old.cloudinaryPublicId) {
      cloudinary.uploader
        .destroy(old.cloudinaryPublicId, { resource_type: 'video', invalidate: true })
        .catch((e) => console.log('Old Cloudinary video not deleted:', e.message));
    }

    const videoSolution = await SolutionVideo.create({
      problemId,
      userId,
      source: 'youtube',
      youtubeId,
      secureUrl: watchUrl,
      thumbnailUrl: `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`,
    });

    res.status(201).json({
      message: 'YouTube video saved successfully',
      videoSolution: {
        id: videoSolution._id,
        youtubeId,
        title,
        thumbnailUrl: videoSolution.thumbnailUrl,
        uploadedAt: videoSolution.createdAt,
      },
    });
  } catch (error) {
    console.error('Error saving YouTube video:', error);
    res.status(500).json({ error: 'Failed to save YouTube video' });
  }
};

module.exports = { deleteVideo , saveVideoMetadata , generateUploadSignature , saveYoutubeVideo , extractYoutubeId };