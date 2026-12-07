'use client'
import Image from "next/image";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";

const Home = () => {
  const [post, setPost] = useState([])
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL
  const [comments, setComments] = useState([])

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const res = await fetch(`${baseUrl}/api/posts`)
        const data = await res.json()
        setPost(data)
      } catch (error) {
        console.error("Failed to fetch posts:", error)
      }
    }
    fetchPost()
  }, [baseUrl])

  const handleComment = async (e) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const commentsData = Object.fromEntries(formData.entries())

    const commentSubmit = {
      comment : commentsData.comment
    }

    try{
      const res = await fetch(`${baseUrl}/api/comments`, {
        method: 'POST',
        headers: {
          'Content-type' : 'application/json'
        },
        body: JSON.stringify(commentSubmit)
      })
      const data = await res.json()

      if(data.insertedId){
        toast.success('Comment added successfully')
        e.target.reset()
      }
      
      
    }catch(error){
      console.error(error)
    }

  }




  useEffect(() => {
    const fetchComment = async () => {
      const res = await fetch(`${baseUrl}/api/comments`)
      const data = await res.json()
      setComments(data)
    }
    fetchComment()
  }, [baseUrl])

  const handleDelete = async (id) => {
    const comfirmDelete = window.confirm('Are you sure you want to delete this comment')
    if (!comfirmDelete) return

    try {
      const res = await fetch(`${baseUrl}/api/deleteComments/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-type': 'application/json'
        }
      })
      const data = await res.json()
      if (data.deletedCount > 0) {
        toast.success('Comment deleted successfully')
      }
    } catch (error) {
      console.error(error)
    }
  }

  return (
    <div className="max-w-2xl mx-auto py-10 px-4">
      <div className="space-y-4">
        {post.length === 0 ? (
          <p className="text-center text-gray-500 py-5">No posts yet.</p>
        ) : (
          post.map((singlePost) => (
            <div key={singlePost._id} className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">

              {/* Header: Avatar & Date */}
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center font-bold">
                  U
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">User</h3>
                  <p className="text-xs text-gray-500">
                    {singlePost.createdAt ? new Date(singlePost.createdAt).toLocaleDateString() : 'Just now'}
                  </p>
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
            </div>
          ))
        )}

      </div>
    </div>
  );
};

export default Home;