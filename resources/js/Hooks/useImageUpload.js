// resources/js/hooks/useImageUpload.js
import { useState, useRef } from 'react';

export function useImageUpload(initialImageUrl) {
    const fileInputRef = useRef(null);
    
    const [previewImage, setPreviewImage] = useState(
        initialImageUrl ? `/storage/${initialImageUrl}` : null
    );
    const [file, setFile] = useState(null);

    const handleImageChange = (e) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            if (selectedFile.size > 2 * 1024 * 1024) {
                alert('Image size must be less than 2MB');
                if (fileInputRef.current) fileInputRef.current.value = '';
                return;
            }
            setFile(selectedFile);
            setPreviewImage(URL.createObjectURL(selectedFile));
        }
    };

    const removeImage = () => {
        setFile(null);
        setPreviewImage(initialImageUrl ? `/storage/${initialImageUrl}` : null);
        if (fileInputRef.current) {
            fileInputRef.current.value = ''; 
        }
    };

    return { fileInputRef, previewImage, file, handleImageChange, removeImage };
}