'use client'

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { FaCloudUploadAlt, FaSpinner } from "react-icons/fa";
import { PiDotsThreeOutlineFill } from "react-icons/pi";
import { toast } from "react-toastify";

const UserPage = () => {
    const [post, setPost] = useState([])
    const [uploading, setUploading] = useState(false);
    const [imagePreview, setImagePreview] = useState(null);
    const [imageUrl, setImageUrl] = useState('');
    const fileInputRef = useRef(null);
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL
    const [comments, setComments] = useState([])
    const [open, setOpen] = useState(false)

    // Image upload to imgbb
    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Validate file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            toast.error('Image size must be less than 5MB');
            return;
        }

        // Validate file type
        if (!file.type.startsWith('image/')) {
            toast.error('Please select an image file');
            return;
        }

        setUploading(true);
        const formData = new FormData();
        formData.append('image', file);

        try {
            const res = await fetch(
                `https://api.imgbb.com/1/upload?key=${process.env.NEXT_PUBLIC_IMGBB_API_KEY}`,
                { method: 'POST', body: formData }
            );
            const data = await res.json();

            if (data.success) {
                const url = data.data.url;
                setImageUrl(url);
                setImagePreview(url);
                toast.success('Image uploaded successfully!');
            } else {
                console.error(data);
                toast.error(data.error?.message || "Image upload failed");
            }
        } catch (error) {
            console.error(error);
            toast.error('Error uploading image. Please try again.');
        } finally {
            setUploading(false);
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        const formData = new FormData(e.currentTarget)
        const postData = Object.fromEntries(formData.entries())

        const dataSubmit = {
            content: postData.content,
            image: imageUrl,
            createdAt: new Date().toISOString()
        }

        try {
            const res = await fetch(`${baseUrl}/api/posts`, {
                method: 'POST',
                headers: {
                    'Content-type': 'application/json'
                },
                body: JSON.stringify(dataSubmit)
            })
            const data = await res.json()

            if (data.insertedId) {
                toast.success('Data added successfully')

                e.target.reset()

                setImageUrl('');
                setImagePreview(null);
            }

        } catch (error) {
            console.error(error)
            toast.error('Something went wrong')
        }
    }

    const handleComment = async (e) => {
        e.preventDefault()
        const formData = new FormData(e.currentTarget)
        const postComment = Object.fromEntries(formData.entries())

        const commentSubmit = {
            comment: postComment.comment
        }

        try {
            const res = await fetch(`${baseUrl}/api/comments`, {
                method: 'POST',
                headers: {
                    'Content-type': 'application/json'
                },
                body: JSON.stringify(commentSubmit)
            })
            const data = await res.json()

            if (data.insertedId) {
                toast.success('Comment added successfully')
                e.target.reset()
            }
        } catch (error) {
            console.error(error)
        }

    }

    useEffect(() => {
        const fetchPost = async () => {
            try {
                const res = await fetch(`${baseUrl}/api/posts`)
                const data = await res.json()
                setPost(data)

            } catch (error) {
                console.error("Failed to fetch posts:", error);
            }
        }
        fetchPost()
    }, [baseUrl])

    useEffect(() => {
        const fetchComment = async () => {
            try {
                const res = await fetch(`${baseUrl}/api/comments`)
                const data = await res.json()
                setComments(data)
            } catch (error) {
                console.error(error)
            }
        }
        fetchComment()
    }, [baseUrl])

    const handleDelete = async (id) => {
        const confirmDelete = window.confirm('Are you sure you want to delete this comment')
        if (!confirmDelete) return

        try {
            const res = await fetch(`${baseUrl}/api/deleteComments/${id}`, {
                method: 'DELETE',
                headers: {
                    'Content-type': 'application/json'
                }
            })
            const data = await res.json()

            if (data.deletedCount > 0) {
                toast.success('Comment deleted successfully!')
            } else {
                toast.error('Failed to delete comment')
            }
        } catch (error) {
            console.error(error)
        }
    }

    const handleDeletePost = async (id) => {
        const confirmDeletePost = window.confirm('Are you sure you want to delete this post')
        if (!confirmDeletePost) return

        try {
            const res = await fetch(`${baseUrl}/api/deletePosts/${id}`, {
                method: 'DELETE',
                headers: {
                    'Content-type': 'application/json'
                }
            })
            const data = await res.json()
            if (data.deletedCount > 0) {
                toast.success('Post deleted successfully!')
            } else {
                toast.error('Failed to delete post')
            }
        } catch (error) {
            console.error(error)
        }
    }

    const handleManu = () => {
        setOpen(!open)
    }

    return (
        <div className="max-w-2xl mx-auto sticky top-0 bg-gray-50 z-10 pb-4">
            <h1 className="text-2xl font-bold text-gray-800 mb-6">My Feed</h1>

            {/* Create Post Form */}
            <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
                <form onSubmit={handleSubmit}>
                    <textarea
                        name="content"
                        placeholder="What's on your mind?"
                        className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                        rows="3"
                        required
                    ></textarea>

                    {/* Image Upload */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Post Image <span className="text-red-500">*</span>
                        </label>
                        <div
                            className={`border-2 border-dashed rounded-lg p-6 text-center transition cursor-pointer
            ${imagePreview ? 'border-green-500 bg-green-50' : 'border-gray-300 hover:border-blue-500'}`}
                            onClick={() => fileInputRef.current?.click()}>
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleImageUpload}
                                accept="image/*"
                                className="hidden"
                            />

                            {uploading ? (
                                <div className="flex items-center justify-center gap-2">
                                    <FaSpinner className="animate-spin text-blue-600" size={24} />
                                    <span className="text-gray-600">Uploading...</span>
                                </div>
                            ) : imagePreview ? (
                                <div className="relative">
                                    <Image
                                        src={imagePreview}
                                        alt="Preview"
                                        width={200}
                                        height={150}
                                        className="mx-auto rounded-lg object-cover max-h-48"
                                        unoptimized
                                    />
                                    <p className="text-sm text-green-600 mt-2">✅ Image uploaded! Click to change</p>
                                </div>
                            ) : (
                                <div className="flex flex-col items-center gap-2">
                                    <FaCloudUploadAlt size={48} className="text-gray-400" />
                                    <p className="text-gray-600">Click or drag to upload image</p>
                                    <p className="text-xs text-gray-400">PNG, JPG, GIF up to 5MB</p>
                                </div>
                            )}
                        </div>

                    </div>

                    <div className="flex justify-end mt-3">
                        <button
                            type="submit"
                            className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors cursor-pointer">
                            Post
                        </button>
                    </div>
                </form>
            </div>

            {/* Display Posts Section */}
            <div className="mt-8 space-y-4">
                {post.length === 0 ? (
                    <p className="text-center text-gray-500 py-5">No posts yet. Be the first to post!</p>
                ) : (
                    post.map((singlePost) => (
                        <div key={singlePost._id} className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">

                            {/* Header: Avatar & Date */}
                            <div className="flex items-center gap-3 mb-3">
                                <div className="w-10 h-10 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center font-bold shrink-0">
                                    U
                                </div>

                                <div className="flex-1 flex justify-between items-center">
                                    <div>
                                        <h3 className="font-semibold text-gray-800">User</h3>
                                        <p className="text-xs text-gray-500">
                                            {singlePost.createdAt ? new Date(singlePost.createdAt).toLocaleDateString() : 'Just now'}
                                        </p>
                                    </div>

                                    <div className="relative flex items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={handleManu}
                                            aria-label="More options"
                                            className="p-2 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-full transition cursor-pointer"
                                        >
                                            <PiDotsThreeOutlineFill className="text-lg" />
                                        </button>

                                        {open && (
                                            <div className="absolute right-0 top-10 z-20 w-28 bg-white border border-gray-200 rounded-lg shadow-lg py-1.5 flex flex-col gap-1">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setOpen(false);
                                                        // এখানে তোর Edit ফাংশন কল করবি
                                                    }}
                                                    className="w-full text-left px-3 py-1.5 text-xs font-semibold text-blue-600 hover:bg-blue-50 transition cursor-pointer"
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setOpen(false);
                                                        handleDeletePost(singlePost._id);
                                                    }}
                                                    className="w-full text-left px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 transition cursor-pointer"
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Post Text Content */}
                            <p className="text-gray-800 whitespace-pre-wrap">{singlePost.content}</p>

                            {/* Post Image (If Exists) */}
                            {singlePost.image && (
                                <div className="mt-3">
                                    <Image
                                        src={singlePost.image}
                                        alt="Post Image"
                                        width={800}
                                        height={500}
                                        className="rounded-lg object-cover w-full max-h-100 border border-gray-100"
                                        unoptimized
                                    />
                                </div>
                            )}

                            {/* Show Comments */}
                            <div className="mt-3 space-y-1">
                                {comments.map((item, index) => (
                                    <div key={item._id || index}
                                        className="text-sm text-gray-700 bg-gray-50 px-3 py-1.5 rounded-lg">
                                        <h3 className="flex justify-between px-1">
                                            {item.comment}
                                            <div className="flex gap-3">
                                                <button className="font-bold text-blue-600 cursor-pointer">Edit</button>

                                                <button onClick={() => handleDelete(item._id)} className="font-bold text-red-600 cursor-pointer">Delete</button>
                                            </div>
                                        </h3>

                                    </div>
                                ))}
                            </div>

                            {/* comment */}
                            <form onSubmit={handleComment}>
                                <div className="">
                                    <textarea
                                        name="comment"
                                        placeholder="Comment"
                                        className="w-full p-1 my-1 border border-gray-300 rounded-lg 
                                focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                                        rows="1"
                                        required
                                    ></textarea>
                                </div>
                                <button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors cursor-pointer">Post</button>
                            </form>


                        </div>
                    ))
                )}
            </div>

        </div>
    );
};

export default UserPage;