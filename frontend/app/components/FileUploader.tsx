'use client';

import { useState } from 'react';
import axios from 'axios';

const API_BASE = 'http://localhost:4000/files'; // NestJS backend

export default function FileUploader() {
	const [file, setFile] = useState<File | null>(null);
	const [progress, setProgress] = useState<number>(0);
	const [uploading, setUploading] = useState(false);
	const [message, setMessage] = useState('');

	const PART_SIZE = 5 * 1024 * 1024; // 5MB

	const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		if (e.target.files && e.target.files[0]) {
			setFile(e.target.files[0]);
		}
	};

	const uploadFile = async () => {
		if (!file) return;
		setUploading(true);
		setProgress(0);
		setMessage('');

		try {
			// 1. Init multipart upload
			const initRes = await axios.post(API_BASE, {
				filename: file.name,
				contentType: file.type || 'application/octet-stream',
				size: file.size,
				userId: 'frontenduser',
			});

			const { uploadId, key } = initRes.data;

			// 2. Get presigned URLs
			const totalParts = Math.ceil(file.size / PART_SIZE);
			const presignedRes = await axios.get(`${API_BASE}/${uploadId}/parts`, {
				params: { key, parts: totalParts },
			});

			const presignedUrls = presignedRes.data;

			// 3. Upload parts
			const etags: { ETag: string; PartNumber: number }[] = [];
			for (let i = 0; i < totalParts; i++) {
				const start = i * PART_SIZE;
				const end = Math.min(start + PART_SIZE, file.size);
				const blob = file.slice(start, end);

				const url = presignedUrls[i].url;

				const res = await axios.put(url, blob, {
					headers: { 'Content-Type': file.type },
					onUploadProgress: (ev) => {
						const partProgress =
							(ev.loaded / ev.total!) * (1 / totalParts) * 100;
						setProgress((prev) => Math.min(100, prev + partProgress));
					},
				});

				etags.push({ ETag: res.headers.etag, PartNumber: i + 1 });
			}

			// 4. Complete upload
			const completeRes = await axios.post(`${API_BASE}/${uploadId}/complete`, {
				key,
				parts: etags,
			});

			setMessage(`✅ Upload complete: ${completeRes.data.location}`);
		} catch (err: any) {
			console.error(err);
			setMessage('❌ Upload failed');
		} finally {
			setUploading(false);
		}
	};

	return (
		<div className="flex flex-col items-center justify-center p-8 bg-white shadow-lg rounded-2xl w-full max-w-lg mx-auto">
			<h1 className="text-2xl font-bold mb-4 text-gray-700">
				Secure File Upload
			</h1>

			<input type="file" className="mb-4" onChange={handleFileChange} />

			{file && (
				<div className="text-gray-600 mb-4">
					<p>
						<strong>File:</strong> {file.name}
					</p>
					<p>
						<strong>Size:</strong> {(file.size / (1024 * 1024)).toFixed(2)} MB
					</p>
				</div>
			)}

			{uploading && (
				<div className="w-full bg-gray-200 rounded-full h-3 mb-4">
					<div
						className="bg-blue-500 h-3 rounded-full transition-all"
						style={{ width: `${progress}%` }}
					></div>
				</div>
			)}

			<button
				onClick={uploadFile}
				disabled={!file || uploading}
				className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
			>
				{uploading ? 'Uploading...' : 'Upload'}
			</button>

			{message && <p className="mt-4 text-gray-700">{message}</p>}
		</div>
	);
}
