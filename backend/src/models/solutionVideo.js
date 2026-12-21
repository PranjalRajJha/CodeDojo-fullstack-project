const mongoose = require('mongoose');
const {Schema} = mongoose;

const isCloudinary = function () { return this.source !== 'youtube'; };

const videoSchema = new Schema({
    problemId: {
        type: Schema.Types.ObjectId,
        ref: 'problem',
        required: true
    },
    userId: {
        type: Schema.Types.ObjectId,
        ref: 'user',
        required: true,
    },
    // 'cloudinary' = uploaded file, 'youtube' = YouTube link
    source: {
        type: String,
        enum: ['cloudinary', 'youtube'],
        default: 'cloudinary'
    },
    youtubeId: {
        type: String,
        required: function () { return this.source === 'youtube'; }
    },
    cloudinaryPublicId: {
        type: String,
        required: isCloudinary
    },
    secureUrl: {
        type: String,
        required: true
    },
    thumbnailUrl: {
        type: String
    },
    duration: {
        type: Number,
        required: isCloudinary
    },
}, {
    timestamps: true
});

// unique only among documents that actually have a Cloudinary id,
// so many YouTube videos (which have none) don't collide
videoSchema.index(
    { cloudinaryPublicId: 1 },
    { unique: true, partialFilterExpression: { cloudinaryPublicId: { $type: 'string' } } }
);

const SolutionVideo = mongoose.model("solutionVideo", videoSchema);

module.exports = SolutionVideo;
