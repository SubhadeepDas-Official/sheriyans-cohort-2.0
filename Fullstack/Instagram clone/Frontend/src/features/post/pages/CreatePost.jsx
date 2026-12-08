import { useEffect, useState, useRef } from 'react';

const CreatePost = () => {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    if (!image) {
      return;
    }
    const imageUrl = URL.createObjectURL(image);
    setPreview(imageUrl);
    return () => URL.revokeObjectURL(imageUrl);
  }, [image]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
      setImage(file);
    }
  };

  const handleCreatePost = (e) => {
    e.preventDefault();
  };

  return (
    <main className="create-post-page">
      <div className="form">
        <form onSubmit={handleCreatePost}>
          <input
            type="file"
            name="image"
            accept="image/*"
            onChange={handleImageChange}
          />

          {preview && (
            <div className="image-preview">
              <img src={preview} alt="Selected preview" />
            </div>
          )}
          <input type="text" placeholder="Enter Caption" />
          <button type="submit" >Create Post</button>
        </form>
      </div>
    </main>
  );
};

export default CreatePost;
