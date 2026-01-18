import React, { useEffect, useRef } from 'react';
import useFileUpload from '../hooks/useFileUpload';
import type { FileUploadProps } from '../interface/fileUpload.interface';
import './FileUpload.scss';
import { Button } from '@/components/ui/button';
import FileUploadIcon from '@mui/icons-material/FileUpload';

const formatBytes = (bytes?: number) => {
	if (!bytes) return '0 B';
	const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
	const i = Math.floor(Math.log(bytes) / Math.log(1024));
	return `${parseFloat((bytes / Math.pow(1024, i)).toFixed(2))} ${sizes[i]}`;
};

const FileUpload: React.FC<FileUploadProps> = ({ label = 'Upload PDF', onFileSelect }) => {
	const { file, onFileChange, clear } = useFileUpload();
	const inputRef = useRef<HTMLInputElement | null>(null);

	// wrapper to debug and trigger native input
	const triggerInputClick = () => {
		console.debug('triggerInputClick, inputRef.current:', inputRef.current);
		inputRef.current?.click();
	};

	// wrapper to debug change event then forward to hook
	const handleNativeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		console.debug('handleNativeChange files:', e.target.files);
		onFileChangeSafe(e);
	};

	// since onFileChange comes from hook, keep a safe local reference in case it's updated
	const onFileChangeSafe = (e: React.ChangeEvent<HTMLInputElement>) => {
		onFileChange(e);
	};

	useEffect(() => {
		console.log("Selected file:", file);
		onFileSelect?.(file ?? null);
	}, [file]);

	return (
		<div className="file-upload">
			<label>{label}</label>
			{/* hidden native input - triggered by the visible shadcn Button */}
			<input
				ref={inputRef}
				type="file"
				accept="application/pdf"
				onChange={handleNativeChange}
				aria-label="Upload PDF file"
				// keep in DOM (not display:none) so programmatic .click() reliably opens picker
				style={{ position: 'absolute', left: '-9999px', width: '1px', height: '1px', overflow: 'hidden' }}
			/>

			<div className="file-picker">
				<div
					className="file-prompt"
					role="button"
					tabIndex={0}
					onClick={(e: React.MouseEvent<HTMLDivElement>) => {
						// only trigger when the container itself is clicked (avoid bubbling from inner Button)
						if (e.currentTarget === e.target) triggerInputClick();
					}}
					onKeyDown={(e) => {
						if (e.key === 'Enter' || e.key === ' ') {
							e.preventDefault();
							triggerInputClick();
						}
					}}
				>
					<Button variant="outline" size="sm" onClick={triggerInputClick} type="button" disabled={!!file}>
						<FileUploadIcon fontSize="small" /> Choose PDF
					</Button>
					{!file && <span className="hint">PDF only</span>}
				</div>
			</div>

			{file ? (
				<div className="details">
					<div>
						<strong>Selected:</strong> {file.name}
					</div>
					<div>
						<strong>Size:</strong> {formatBytes(file.size)}
					</div>
					<div className="actions">
						<Button
							type="button"
							variant="destructive"
							size="sm"
							onClick={() => {
								// clear hook state
								clear();
								// reset native input so selecting the same file again will fire change
								if (inputRef.current) inputRef.current.value = '';
							}}
						>
							<FileUploadIcon /> Remove
						</Button>
					</div>
				</div>
			) : (
				<div className="empty">No file selected</div>
			)}
		</div>
	);
};

export default FileUpload;
