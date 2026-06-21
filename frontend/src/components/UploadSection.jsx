import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { uploadPDF } from '../api/api'
import { FileText, Upload, CheckCircle2, Loader2, AlertCircle, X } from 'lucide-react'

export default function UploadSection({ onUploaded }) {
  const [status, setStatus] = useState('idle') // idle | uploading | success | error
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [file, setFile] = useState(null)

  const onDrop = useCallback(async (acceptedFiles) => {
    const pdf = acceptedFiles[0]
    if (!pdf) return
    setFile(pdf)
    setStatus('uploading')
    setError('')
    try {
      const res = await uploadPDF(pdf)
      setResult(res.data)
      setStatus('success')
      onUploaded?.(res.data)
    } catch (err) {
      setError(err.response?.data?.detail || 'Upload failed. Is the backend running?')
      setStatus('error')
    }
  }, [onUploaded])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    maxFiles: 1,
    disabled: status === 'uploading',
  })

  const reset = () => {
    setStatus('idle')
    setResult(null)
    setFile(null)
    setError('')
  }

  return (
    <div className="card space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="section-title">Step 1</p>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-brand-400" /> PDF Ingestion
          </h2>
        </div>
        {status !== 'idle' && (
          <button onClick={reset} className="text-white/30 hover:text-white/70 transition-colors">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {status === 'idle' || status === 'uploading' ? (
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all duration-200
            ${isDragActive
              ? 'border-brand-400 bg-brand-500/10'
              : 'border-white/10 hover:border-brand-500/50 hover:bg-surface-700/50'
            }`}
        >
          <input {...getInputProps()} />
          {status === 'uploading' ? (
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="w-10 h-10 text-brand-400 animate-spin" />
              <p className="text-white/60 text-sm">Chunking & indexing <span className="text-white font-medium">{file?.name}</span> at 3 chunk sizes…</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-brand-500/20 flex items-center justify-center">
                <Upload className="w-7 h-7 text-brand-400" />
              </div>
              <div>
                <p className="text-white font-medium">Drop your PDF here, or click to browse</p>
                <p className="text-white/40 text-xs mt-1">Indexed at chunk sizes 500, 1000 & 2000 simultaneously</p>
              </div>
            </div>
          )}
        </div>
      ) : status === 'success' ? (
        <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-5 animate-slide-up">
          <div className="flex items-center gap-3 mb-4">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <p className="text-emerald-400 font-semibold">{result.filename} indexed successfully</p>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {Object.entries(result.chunks_created).map(([size, count]) => (
              <div key={size} className="bg-surface-700/50 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold text-white">{count}</p>
                <p className="text-xs text-white/40 mt-0.5">chunks @ {size}</p>
              </div>
            ))}
          </div>
          <div className="flex justify-between items-center mt-4">
            <p className="text-xs text-white/30 font-mono truncate">hash: {result.document_hash}</p>
            <button onClick={reset} className="btn-secondary text-xs py-1.5 px-3">
              Upload another
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-4 flex items-center gap-3 animate-slide-up">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
          <p className="text-rose-300 text-sm">{error}</p>
        </div>
      )}
    </div>
  )
}
