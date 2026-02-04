'use client';

import { useState, useCallback } from 'react';
import { Upload, X, FileImage, AlertCircle, Loader2 } from 'lucide-react';

interface FileUploadProps {
    onFileSelected: (file: File | null) => void;
    onUploadComplete?: (url: string) => void;
    accept?: string;
    maxSizeMB?: number;
    label?: string;
    description?: string;
}

export function FileUpload({
    onFileSelected,
    onUploadComplete,
    accept = 'image/*,.pdf,.ai,.eps',
    maxSizeMB = 10,
    label = 'Upload your file',
    description = 'Drag and drop or click to browse',
}: FileUploadProps) {
    const [file, setFile] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [isUploading, setIsUploading] = useState(false);

    const maxSizeBytes = maxSizeMB * 1024 * 1024;

    const validateFile = useCallback((file: File): string | null => {
        // Check file size
        if (file.size > maxSizeBytes) {
            return `File is too large. Maximum size is ${maxSizeMB}MB.`;
        }

        // Check file type
        const allowedTypes = accept.split(',').map(t => t.trim());
        const isValidType = allowedTypes.some(type => {
            if (type.startsWith('.')) {
                return file.name.toLowerCase().endsWith(type);
            }
            if (type.endsWith('/*')) {
                const mainType = type.replace('/*', '');
                return file.type.startsWith(mainType);
            }
            return file.type === type;
        });

        if (!isValidType) {
            return 'File type not supported. Please upload an image, PDF, AI, or EPS file.';
        }

        return null;
    }, [accept, maxSizeBytes, maxSizeMB]);

    const handleFile = useCallback(async (selectedFile: File) => {
        setError(null);

        const validationError = validateFile(selectedFile);
        if (validationError) {
            setError(validationError);
            return;
        }

        setFile(selectedFile);
        onFileSelected(selectedFile);

        // Create preview for images
        if (selectedFile.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = (e) => {
                setPreview(e.target?.result as string);
            };
            reader.readAsDataURL(selectedFile);
        } else {
            setPreview(null);
        }

        // If upload handler provided, upload to Supabase
        if (onUploadComplete) {
            setIsUploading(true);
            try {
                // Create form data for upload
                const formData = new FormData();
                formData.append('file', selectedFile);

                // Upload via API route (to be created)
                const response = await fetch('/api/upload', {
                    method: 'POST',
                    body: formData,
                });

                if (!response.ok) {
                    throw new Error('Upload failed');
                }

                const { url } = await response.json();
                onUploadComplete(url);
            } catch {
                setError('Upload failed. Please try again.');
            } finally {
                setIsUploading(false);
            }
        }
    }, [onFileSelected, onUploadComplete, validateFile]);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);

        const droppedFile = e.dataTransfer.files[0];
        if (droppedFile) {
            handleFile(droppedFile);
        }
    }, [handleFile]);

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    }, []);

    const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            handleFile(selectedFile);
        }
    }, [handleFile]);

    const handleRemove = useCallback(() => {
        setFile(null);
        setPreview(null);
        setError(null);
        onFileSelected(null);
    }, [onFileSelected]);

    return (
        <div className="w-full">
            {!file ? (
                <label
                    className={`
                        relative flex flex-col items-center justify-center
                        w-full h-48 border-2 border-dashed rounded-xl
                        cursor-pointer transition-all duration-200
                        ${isDragging
                            ? 'border-black bg-gray-50'
                            : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50/50'
                        }
                    `}
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                >
                    <input
                        type="file"
                        className="hidden"
                        accept={accept}
                        onChange={handleInputChange}
                    />
                    <Upload
                        className={`w-10 h-10 mb-3 ${isDragging ? 'text-black' : 'text-gray-400'}`}
                    />
                    <p className="text-sm font-medium text-gray-700">{label}</p>
                    <p className="text-xs text-gray-400 mt-1">{description}</p>
                    <p className="text-xs text-gray-400 mt-1">
                        Max {maxSizeMB}MB • Images, PDF, AI, EPS
                    </p>
                </label>
            ) : (
                <div className="relative w-full rounded-xl border border-gray-200 overflow-hidden">
                    {preview ? (
                        <div className="relative aspect-video bg-gray-100">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                                src={preview}
                                alt="Preview"
                                className="w-full h-full object-contain"
                            />
                        </div>
                    ) : (
                        <div className="flex items-center justify-center aspect-video bg-gray-50">
                            <FileImage className="w-12 h-12 text-gray-400" />
                        </div>
                    )}
                    <div className="p-3 bg-white border-t border-gray-100">
                        <div className="flex items-center justify-between">
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-gray-900 truncate">
                                    {file.name}
                                </p>
                                <p className="text-xs text-gray-400">
                                    {(file.size / 1024 / 1024).toFixed(2)} MB
                                </p>
                            </div>
                            {isUploading ? (
                                <Loader2 className="w-5 h-5 text-gray-400 animate-spin" />
                            ) : (
                                <button
                                    onClick={handleRemove}
                                    className="p-1.5 hover:bg-gray-100 rounded-full transition-colors"
                                    aria-label="Remove file"
                                >
                                    <X className="w-4 h-4 text-gray-500" />
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {error && (
                <div className="flex items-center gap-2 mt-3 text-red-600">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <p className="text-sm">{error}</p>
                </div>
            )}
        </div>
    );
}
