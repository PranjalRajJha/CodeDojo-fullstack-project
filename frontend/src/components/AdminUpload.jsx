import { useParams } from 'react-router';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import axiosClient from '../utils/axiosClient'
import BackButton from '../components/BackButton';
import { extractYoutubeId, youtubeEmbedUrl } from '../utils/youtube';

function AdminUpload(){
    
const { problemId } = useParams();

    
    const [uploading, setUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [uploadedVideo, setUploadedVideo] = useState(null);

    // 'youtube' = paste a YouTube link, 'file' = upload a recording to Cloudinary
    const [mode, setMode] = useState('youtube');
    const [youtubeUrl, setYoutubeUrl] = useState('');
    const [savingLink, setSavingLink] = useState(false);
    const [linkError, setLinkError] = useState('');
    const [savedLink, setSavedLink] = useState(null);
    const previewId = extractYoutubeId(youtubeUrl);

    const saveYoutubeLink = async (e) => {
        e.preventDefault();
        setLinkError('');
        setSavedLink(null);
        if (!previewId) {
            setLinkError('Please enter a valid YouTube video link');
            return;
        }
        setSavingLink(true);
        try {
            const { data } = await axiosClient.post('/video/youtube', {
                problemId,
                url: youtubeUrl,
            });
            setSavedLink(data.videoSolution);
            setYoutubeUrl('');
        } catch (err) {
            setLinkError(err.response?.data?.error || 'Failed to save the link. Please try again.');
        } finally {
            setSavingLink(false);
        }
    };
    
      const {
        register,
        handleSubmit,
        watch,
        formState: { errors },
        reset,
        setError,
        clearErrors
      } = useForm();
    
      const selectedFile = watch('videoFile')?.[0];
    
      // Upload video to Cloudinary
      const onSubmit = async (data) => {
        const file = data.videoFile[0];
        
        setUploading(true);
        setUploadProgress(0);
        clearErrors();
    
        try {
 
          // Step 1: Get upload signature from backend
          const signatureResponse = await axiosClient.get(`/video/create/${problemId}`);
          const { signature, timestamp, public_id, api_key, cloud_name, upload_url } = signatureResponse.data;
          console.log("CLOUDINARY SIGNATURE DATA:", {
  signature,
  timestamp,
  public_id,
  api_key,
  cloud_name,
  upload_url
});

    
          // Step 2: Create FormData for Cloudinary upload
          const formData = new FormData();
          formData.append('file', file);
          formData.append('signature', signature);
          formData.append('timestamp', timestamp);
          formData.append('public_id', public_id);
          formData.append('api_key', api_key);
    
          // Step 3: Upload directly to Cloudinary
        const uploadResponse = await axios.post(upload_url, formData, {
          onUploadProgress: (progressEvent) => {
            if (progressEvent.total) {
              const progress = Math.round(
                (progressEvent.loaded * 100) / progressEvent.total
              );
              setUploadProgress(progress);
            }
          },
        });
    
          const cloudinaryResult = uploadResponse.data;
    
          // Step 4: Save video metadata to backend
          const metadataResponse = await axiosClient.post('/video/save', {
            problemId:problemId,
            cloudinaryPublicId: cloudinaryResult.public_id,
            secureUrl: cloudinaryResult.secure_url,
            duration: cloudinaryResult.duration,
          });
    
          setUploadedVideo(metadataResponse.data.videoSolution);
          reset(); // Reset form after successful upload
          
        } catch (err) {
    console.log("UPLOAD ERROR:", err);
    console.log("STATUS:", err.response?.status);
    console.log("DATA:", err.response?.data);
    console.log("CLOUDINARY ERROR:", err.response?.data?.error);
    console.log("CLOUDINARY MESSAGE:", err.response?.data?.error?.message);

    setError('root', {
        type: 'manual',
        message:
            err.response?.data?.error?.message ||
            err.response?.data?.message ||
            'Upload failed. Please try again.'
    });
}
 finally {
          setUploading(false);
          setUploadProgress(0);
        }
        
      };
    
      // Format file size
      const formatFileSize = (bytes) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
      };
    
      // Format duration
      const formatDuration = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
      };
    
      return (
        <div className="max-w-xl mx-auto p-6">
          <div className="card bg-base-100 border border-base-300">
            <div className="card-body">
              <h2 className="card-title">Add Video Solution</h2>

              {/* Source switch */}
              <div role="tablist" className="tabs tabs-box w-full">
                <button
                  type="button"
                  role="tab"
                  className={`tab flex-1 ${mode === 'youtube' ? 'tab-active' : ''}`}
                  onClick={() => setMode('youtube')}
                  disabled={uploading || savingLink}
                >
                  YouTube link
                </button>
                <button
                  type="button"
                  role="tab"
                  className={`tab flex-1 ${mode === 'file' ? 'tab-active' : ''}`}
                  onClick={() => setMode('file')}
                  disabled={uploading || savingLink}
                >
                  Upload file
                </button>
              </div>

              {mode === 'youtube' && (
                <form onSubmit={saveYoutubeLink} className="space-y-4">
                  <div className="form-control w-full">
                    <label className="label">
                      <span className="label-text">YouTube video link</span>
                    </label>
                    <input
                      type="url"
                      placeholder="https://www.youtube.com/watch?v=..."
                      value={youtubeUrl}
                      onChange={(e) => { setYoutubeUrl(e.target.value); setLinkError(''); }}
                      className={`input input-bordered w-full ${youtubeUrl && !previewId ? 'input-error' : ''}`}
                      disabled={savingLink}
                    />
                    <label className="label">
                      <span className={`label-text-alt ${youtubeUrl && !previewId ? 'text-error' : ''}`}>
                        {youtubeUrl && !previewId
                          ? 'Not a valid YouTube video link'
                          : 'The video must be Public or Unlisted, with embedding allowed.'}
                      </span>
                    </label>
                  </div>

                  {/* Preview */}
                  {previewId && (
                    <div className="w-full aspect-video rounded-lg overflow-hidden bg-black">
                      <iframe
                        src={youtubeEmbedUrl(previewId)}
                        title="YouTube video preview"
                        className="w-full h-full"
                        allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        referrerPolicy="strict-origin-when-cross-origin"
                        allowFullScreen
                      />
                    </div>
                  )}

                  {linkError && (
                    <div className="alert alert-error">
                      <span>{linkError}</span>
                    </div>
                  )}

                  {savedLink && (
                    <div className="alert alert-success">
                      <div>
                        <h3 className="font-bold">Video solution saved!</h3>
                        {savedLink.title && <p className="text-sm">{savedLink.title}</p>}
                        <p className="text-sm">It now appears in this problem's Editorial tab.</p>
                      </div>
                    </div>
                  )}

                  <div className="card-actions justify-end">
                    <button type="submit" disabled={savingLink || !previewId} className="btn btn-primary">
                      {savingLink ? 'Saving...' : 'Save YouTube Link'}
                    </button>
                  </div>
                </form>
              )}

              {mode === 'file' && (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                {/* File Input */}
                <div className="form-control w-full">
                  <label className="label">
                    <span className="label-text">Choose video file</span>
                  </label>
                  <input
                    type="file"
                    accept="video/*"
                    {...register('videoFile', {
                      required: 'Please select a video file',
                      validate: {
                        isVideo: (files) => {
                          if (!files || !files[0]) return 'Please select a video file';
                          const file = files[0];
                          return file.type.startsWith('video/') || 'Please select a valid video file';
                        },
                        fileSize: (files) => {
                          if (!files || !files[0]) return true;
                          const file = files[0];
                          const maxSize = 100 * 1024 * 1024; // 100MB
                          return file.size <= maxSize || 'File size must be less than 100MB';
                        }
                      }
                    })}
                    className={`file-input file-input-bordered w-full ${errors.videoFile ? 'file-input-error' : ''}`}
                    disabled={uploading}
                  />
                  {errors.videoFile && (
                    <label className="label">
                      <span className="label-text-alt text-error">{errors.videoFile.message}</span>
                    </label>
                  )}
                </div>
    
                {/* Selected File Info */}
                {selectedFile && (
                  <div className="alert alert-info">
                    <div>
                      <h3 className="font-bold">Selected File:</h3>
                      <p className="text-sm">{selectedFile.name}</p>
                      <p className="text-sm">Size: {formatFileSize(selectedFile.size)}</p>
                    </div>
                  </div>
                )}
    
                {/* Upload Progress */}
                {uploading && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Uploading...</span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <progress 
                      className="progress progress-primary w-full" 
                      value={uploadProgress} 
                      max="100"
                    ></progress>
                  </div>
                )}
    
                {/* Error Message */}
                {errors.root && (
                  <div className="alert alert-error">
                    <span>{errors.root.message}</span>
                  </div>
                )}
    
                {/* Success Message */}
                {uploadedVideo && (
                  <div className="alert alert-success">
                    <div>
                      <h3 className="font-bold">Upload Successful!</h3>
                      <p className="text-sm">Duration: {formatDuration(uploadedVideo.duration)}</p>
                      <p className="text-sm">Uploaded: {new Date(uploadedVideo.uploadedAt).toLocaleString()}</p>
                    </div>
                  </div>
                )}
    
                {/* Upload Button */}
                <div className="card-actions justify-end">
                  <button
                    type="submit"
                    disabled={uploading}
                    className={`btn btn-primary ${uploading ? 'loading' : ''}`}
                  >
                    {uploading ? 'Uploading...' : 'Upload Video'}
                  </button>
                </div>
              </form>
              )}

            </div>
          </div>
                        <BackButton to="/admin" />

        </div>
    );
}


export default AdminUpload;