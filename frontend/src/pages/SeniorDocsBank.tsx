import { useEffect, useMemo, useRef, useState, type CSSProperties, type SyntheticEvent } from 'react';
import {
  Calendar,
  Download,
  FileText,
  Image as ImageIcon,
  Minus,
  Plus,
  Upload,
  User,
  X,
  ChevronLeft,
  ChevronRight,
  Check,
  Pencil,
  Trash2,
} from 'lucide-react';
import { useAuthStore } from '../stores/authStore';
import { useTranslation } from '../hooks/useTranslation';
import { useToast } from '../components/Toast';
import { api, getErrorMessage } from '../services/api';

interface Photo {
  id: string;
  filename: string;
  path: string;
  size: number;
  title: string;
  description: string;
  category: string;
  uploadedBy: string;
  uploadedAt: string;
  type: string;
  folder?: string;
  mimeType?: string;
}

interface AlbumAsset {
  id: string;
  title: string;
  path: string;
  folder: string;
  type: 'image' | 'video' | 'document' | 'file';
  framing?: 'top' | 'portrait';
}

type TileStyle = CSSProperties & { '--tile-index': number };

const handleImageError = (event: SyntheticEvent<HTMLImageElement>) => {
  if (!event.currentTarget.src.endsWith('/media/logo.png')) {
    event.currentTarget.src = '/media/logo.png';
  }
};

const albumAssets: AlbumAsset[] = [
  { id: 'uni-campus-photo', title: 'Campus Activity', path: '/media/20251201_111913.jpg', folder: 'University', type: 'image' },
  { id: 'uni-campus-view', title: 'Campus Grounds', path: '/media/campus-.png', folder: 'University', type: 'image' },
  { id: 'uni-campus-hero', title: 'Haramaya University Campus', path: '/media/campus-hero.png', folder: 'University', type: 'image' },
  { id: 'uni-hotel', title: 'Hotel Management', path: '/media/hotel.png', folder: 'University', type: 'image' },
  { id: 'uni-language', title: 'Language Hub', path: '/media/language-hub.png', folder: 'University', type: 'image' },
  { id: 'uni-tourism', title: 'Tourism Studies', path: '/media/toursim.png', folder: 'University', type: 'image' },
  { id: 'uni-vlog', title: 'University Vlog', path: '/media/vlog.png', folder: 'University', type: 'image' },
  { id: 'academic-calendar', title: '2019 E.C Academic Calendar', path: '/media/2019%20E.C%20Academic%20Calender.pdf', folder: 'University', type: 'document' },
  { id: 'jersey-1', title: 'Jersey Day 1', path: '/media/jersey/jersy.png', folder: 'Jersey Day', type: 'image', framing: 'portrait' },
  { id: 'jersey-2', title: 'Jersey Day 2', path: '/media/jersey/jersy2.png', folder: 'Jersey Day', type: 'image' },
  { id: 'jersey-3', title: 'Jersey Day 3', path: '/media/jersey/jersy3.png', folder: 'Jersey Day', type: 'image' },
  { id: 'jersey-4', title: 'Jersey Day 4', path: '/media/jersey/jersy4.png', folder: 'Jersey Day', type: 'image' },
  { id: 'jersey-5', title: 'Jersey Day 5', path: '/media/jersey/jersy5.png', folder: 'Jersey Day', type: 'image', framing: 'portrait' },
  { id: 'birthday-1', title: 'GC Birthday 1', path: '/media/gc-birthday/DSC_0291.JPG', folder: 'GC Birthday', type: 'image', framing: 'top' },
  { id: 'birthday-2', title: 'GC Birthday 2', path: '/media/gc-birthday/DSC_0317.JPG', folder: 'GC Birthday', type: 'image', framing: 'top' },
  { id: 'birthday-3', title: 'GC Birthday 3', path: '/media/gc-birthday/DSC_0408.JPG', folder: 'GC Birthday', type: 'image', framing: 'top' },
  { id: 'trip-excursion', title: 'Lake Haramaya Field Trip', path: '/media/trips/lake-haramaya.png', folder: 'Field Trips', type: 'image' },
  { id: 'trip-haramaya', title: 'Lake Haramaya', path: '/media/trips/haramaya-lake.png', folder: 'Field Trips', type: 'image' },
  { id: 'trip-hiking', title: 'Hiking and Eco-Tourism', path: '/media/trips/hiking.png', folder: 'Field Trips', type: 'image' },
  { id: 'trip-lake', title: 'Lake Tourism', path: '/media/trips/lake.png', folder: 'Field Trips', type: 'image' },
  { id: 'trip-lake-visit', title: 'Lake Haramaya Visit', path: '/media/trips/lake-haramaya.png', folder: 'Field Trips', type: 'image' },
  { id: 'leadership-portrait', title: 'Haramaya University Campus', path: '/media/campus-hero.png', folder: 'Campus Life', type: 'image', framing: 'top' },
  { id: 'leadership-master', title: 'Faculty Portrait', path: '/media/campus-leadership/master.png', folder: 'Campus Life', type: 'image', framing: 'top' },
  { id: 'leadership-photo', title: 'Campus Leadership', path: '/media/campus-leadership/photo.png', folder: 'Campus Life', type: 'image', framing: 'top' },
  { id: 'leadership-dsc-0291', title: 'Campus Life 1', path: '/media/gc-birthday/DSC_0291.JPG', folder: 'Campus Life', type: 'image', framing: 'top' },
  { id: 'leadership-dsc-0317', title: 'Campus Life 2', path: '/media/gc-birthday/DSC_0317.JPG', folder: 'Campus Life', type: 'image', framing: 'top' },
  { id: 'leadership-dsc-0408', title: 'Campus Life 3', path: '/media/gc-birthday/DSC_0408.JPG', folder: 'Campus Life', type: 'image', framing: 'top' },
  { id: 'leadership-img-3645', title: 'Student Activities', path: '/media/campus-leadership/IMG_3645.png', folder: 'Campus Life', type: 'image' },
  { id: 'leadership-img-3997', title: 'Campus Activities', path: '/media/campus-leadership/IMG_3997%20(2).png', folder: 'Campus Life', type: 'image' },
  { id: 'leadership-img-3998-2', title: 'Group Activities', path: '/media/campus-leadership/IMG_3998%20(2).png', folder: 'Campus Life', type: 'image' },
  { id: 'leadership-img-3998', title: 'Practical Sessions', path: '/media/campus-leadership/IMG_3998.png', folder: 'Campus Life', type: 'image' },
  { id: 'leadership-img-4521', title: 'Campus Field Activities', path: '/media/campus-leadership/IMG_4521.png', folder: 'Campus Life', type: 'image' },
  { id: 'leadership-img-4911', title: 'Campus Facilities', path: '/media/campus-leadership/IMG_4911.png', folder: 'Campus Life', type: 'image' },
  { id: 'leadership-photo-1', title: 'Department Activities', path: '/media/campus-leadership/photo_2026-12-26_14-55-34.jpg', folder: 'Campus Life', type: 'image' },
  { id: 'leadership-photo-2', title: 'Professional Development', path: '/media/campus-leadership/photo_2026-12-26_14-55-52.jpg', folder: 'Campus Life', type: 'image', framing: 'top' },
  { id: 'leadership-photo-3', title: 'Practical Training', path: '/media/campus-leadership/photo_2026-12-26_14-56-04.jpg', folder: 'Campus Life', type: 'image' },
  { id: 'misc-events', title: 'Campus Events', path: '/media/misc-events/events.png', folder: 'Campus Events', type: 'image' },
  { id: 'misc-heritage', title: 'Heritage Architecture', path: '/media/misc-events/heritage-balcony.webp', folder: 'Campus Events', type: 'image', framing: 'top' },
  { id: 'misc-housekeeping', title: 'Housekeeping Lab', path: '/media/misc-events/housekeeping-lab.webp', folder: 'Campus Events', type: 'image' },
  { id: 'misc-lobby', title: 'Front Desk Briefing', path: '/media/misc-events/lobby-briefing.webp', folder: 'Campus Events', type: 'image' },
  { id: 'misc-photo4', title: 'Campus Facilities', path: '/media/misc-events/photo4.png', folder: 'Campus Events', type: 'image' },
  { id: 'misc-photo5', title: 'Student Activities', path: '/media/misc-events/photo5.png', folder: 'Campus Events', type: 'image' },
  { id: 'misc-photo-2026', title: 'Campus Life', path: '/media/misc-events/photo_2026-12-26_14-56-14.jpg', folder: 'Campus Events', type: 'image' },
  { id: 'misc-video-1', title: 'Campus Video 1', path: '/media/misc-events/IMG_4018.MOV', folder: 'Campus Events', type: 'video' },
  { id: 'misc-video-2', title: 'Campus Video 2', path: '/media/misc-events/IMG_4019.MOV', folder: 'Campus Events', type: 'video' },
  { id: 'misc-heic', title: 'Campus Photo (HEIC)', path: '/media/misc-events/IMG_0176.HEIC', folder: 'Campus Events', type: 'file' },
];

export default function SeniorDocsBank() {
  const { t } = useTranslation();
  const user = useAuthStore(state => state.user);
  const isAdmin = Boolean(user?.roles.includes('admin'));
  const toast = useToast();
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('field_work');
  const [folder, setFolder] = useState('University');
  const [openFolders, setOpenFolders] = useState<Record<string, boolean>>({});
  const [editingFolderId, setEditingFolderId] = useState<string | null>(null);
  const [folderDraft, setFolderDraft] = useState('');
  const [savingFolder, setSavingFolder] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [schedulePreviewFolder, setSchedulePreviewFolder] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragStart = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);

  const localPhotos = useMemo(() => albumAssets.filter(asset => asset.type === 'image'), []);
  const uploadedAssets = useMemo(() => photos.map(photo => {
    const mimeType = photo.mimeType ?? '';
    const extension = (photo.filename ?? '').split('.').pop()?.toLowerCase();
    const type: AlbumAsset['type'] = mimeType.startsWith('image/') || ['jpg', 'jpeg', 'png', 'webp'].includes(extension || '')
      ? 'image'
      : mimeType.startsWith('video/') || ['mp4', 'webm', 'mov'].includes(extension || '')
        ? 'video'
        : mimeType === 'application/pdf' || extension === 'pdf'
          ? 'document'
          : 'file';
    return {
      id: photo.id,
      title: photo.title,
      path: photo.path,
      folder: photo.folder || 'Uploaded Photos',
      type,
    };
  }), [photos]);
  const uploadedPhotos = useMemo(() => uploadedAssets.filter(asset => asset.type === 'image'), [uploadedAssets]);
  const lightboxPhotos = useMemo(() => [...localPhotos, ...uploadedPhotos], [localPhotos, uploadedPhotos]);
  const folders = useMemo(
    () => [...new Set([...albumAssets.map(asset => asset.folder), ...uploadedAssets.map(asset => asset.folder)])],
    [uploadedAssets]
  );

  useEffect(() => {
    void loadPhotos();
  }, []);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLightboxIndex(null);
      if (event.key === 'ArrowLeft') moveLightbox(-1);
      if (event.key === 'ArrowRight') moveLightbox(1);
    };
    document.addEventListener('keydown', handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [lightboxIndex, lightboxPhotos.length]);

  const loadPhotos = async () => {
    try {
      const response = await api.get('/files/senior-docs/photos');
      if (response.data.success) setPhotos(response.data.data);
    } catch (error) {
      console.error('Unable to load uploaded Senior Documents Bank media; local albums remain available.', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePhotoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 50 * 1024 * 1024) {
      toast.error(t('upload.tooLarge'));
      return;
    }
    if (!title.trim()) {
      toast.error(t('upload.titleRequired'));
      return;
    }

    setUploading(true);
    try {
      const CHUNK_THRESHOLD = 3 * 1024 * 1024;
      const CHUNK_SIZE = 2 * 1024 * 1024;
      let uploadedSuccess = false;

      if (file.size > CHUNK_THRESHOLD) {
        const totalChunks = Math.ceil(file.size / CHUNK_SIZE);
        const uploadId = `up-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        for (let i = 0; i < totalChunks; i++) {
          const chunk = file.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE);
          const chunkForm = new FormData();
          chunkForm.append('uploadId', uploadId);
          chunkForm.append('chunkIndex', String(i));
          chunkForm.append('totalChunks', String(totalChunks));
          chunkForm.append('filename', file.name);
          chunkForm.append('mimeType', file.type || 'application/octet-stream');
          chunkForm.append('title', title);
          chunkForm.append('description', description);
          chunkForm.append('category', category);
          chunkForm.append('folder', folder);
          chunkForm.append('chunk', chunk, file.name);
          const res = await api.post('/files/senior-docs/upload-chunk', chunkForm);
          if (res.data.complete && res.data.success) {
            uploadedSuccess = true;
          }
        }
      } else {
        const formData = new FormData();
        formData.append('photo', file);
        formData.append('title', title);
        formData.append('description', description);
        formData.append('category', category);
        formData.append('folder', folder);
        const response = await api.post('/files/senior-docs/upload', formData);
        uploadedSuccess = Boolean(response.data.success);
      }

      if (uploadedSuccess) {
        toast.success(t('upload.success'));
        setTitle('');
        setDescription('');
        setCategory('field_work');
        await loadPhotos();
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  const saveFolder = async (photoId: string) => {
    if (!folderDraft.trim()) {
      toast.error('Folder name is required');
      return;
    }
    setSavingFolder(true);
    try {
      await api.patch(`/files/media/${photoId}`, { folder: folderDraft.trim() });
      toast.success('Folder updated');
      setEditingFolderId(null);
      await loadPhotos();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSavingFolder(false);
    }
  };

  const deleteUpload = async (photoId: string) => {
    if (!window.confirm('Delete this uploaded item?')) return;
    try {
      await api.delete(`/files/media/${photoId}`);
      toast.success('Uploaded item deleted');
      await loadPhotos();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const moveLightbox = (direction: number) => {
    setLightboxIndex(current => current === null ? null : (current + direction + lightboxPhotos.length) % lightboxPhotos.length);
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const setZoomLevel = (value: number) => {
    setZoom(Math.max(1, Math.min(2, value)));
    if (value <= 1) setPan({ x: 0, y: 0 });
  };

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

  const getCategoryLabel = (cat: string) => ({
    field_work: 'Field Work',
    lab_work: 'Lab Work',
    training: 'Training',
    events: 'Events',
    general: 'General'
  }[cat] || cat);

  const renderAsset = (asset: AlbumAsset, index: number) => {
    if (asset.type === 'video') {
      return (
        <div className="media-tile media-tile-stagger" key={asset.id} style={{ '--tile-index': index } as TileStyle}>
          <video src={asset.path} controls preload="metadata" playsInline className="aspect-video w-full rounded-lg bg-black object-cover" aria-label={asset.title} />
          <p className="mt-2 text-sm font-medium">{asset.title}</p>
        </div>
      );
    }

    if (asset.type === 'document') {
      return (
        <div className="media-tile media-tile-stagger rounded-lg border border-border bg-surface-elevated p-3" key={asset.id} style={{ '--tile-index': index } as TileStyle}>
          <iframe src={asset.path} title={asset.title} className="h-52 w-full rounded-md border border-border bg-white" />
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-sm font-medium"><FileText className="h-4 w-4 text-primary-600" />{asset.title}</span>
            <span className="flex gap-2">
              <a href={asset.path} target="_blank" rel="noreferrer" className="btn btn-secondary px-2 py-1">Open preview</a>
              <a href={asset.path} download className="btn btn-secondary px-2 py-1" aria-label={`Download ${asset.title}`}><Download className="h-4 w-4" /></a>
            </span>
          </div>
        </div>
      );
    }
    if (asset.type === 'file') {
      return (
        <a key={asset.id} href={asset.path} download className="media-tile media-tile-stagger flex items-center gap-3 rounded-lg border border-border p-4 hover:border-primary-500" style={{ '--tile-index': index } as TileStyle}>
          <FileText className="h-8 w-8 text-primary-600" /><span className="text-sm font-medium">{asset.title}</span><Download className="ml-auto h-4 w-4" />
        </a>
      );
    }
    const imageIndex = lightboxPhotos.findIndex(photo => photo.id === asset.id);
    return (
      <button key={asset.id} type="button" className="media-tile media-tile-stagger group text-left" style={{ '--tile-index': index } as TileStyle} onClick={() => { setLightboxIndex(imageIndex); setZoom(1); setPan({ x: 0, y: 0 }); }} aria-label={`View ${asset.title}`}>
        <img src={asset.path} alt={asset.title} loading="lazy" onError={handleImageError} className={`aspect-square w-full rounded-lg bg-surface-sunken object-cover transition-transform duration-300 group-hover:scale-[1.03] ${asset.framing === 'top' ? 'object-top' : 'object-[50%_25%]'}`} />
        <span className="mt-2 block text-sm font-medium">{asset.title}</span>
      </button>
    );
  };

  const activeLightboxPhoto = lightboxIndex === null ? null : lightboxPhotos[lightboxIndex];

  return (
    <div className="container-custom py-8">
      <header className="mb-8">
        <p className="editorial-kicker">CSSH · Tourism and Hotel Management</p>
        <h1 className="editorial-title text-4xl">Senior Documents Bank</h1>
        <p className="mt-3 max-w-2xl text-text-secondary">Browse campus albums, event videos, and program documents. Open any folder to view each item individually.</p>
      </header>

      {isAdmin && (
        <section className="card mb-8 p-6">
          <h2 className="mb-4 text-xl font-semibold">Upload Department Media</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="label">Title *
              <input value={title} onChange={event => setTitle(event.target.value)} placeholder="Enter photo title" className="input mt-1" disabled={uploading} />
            </label>
            <label className="label">Category
              <select value={category} onChange={event => setCategory(event.target.value)} className="input mt-1" disabled={uploading}>
                <option value="field_work">Field Work</option><option value="lab_work">Lab Work</option><option value="training">Training</option><option value="events">Events</option><option value="general">General</option>
              </select>
            </label>
            <label className="label md:col-span-2">Folder
              <select value={folder} onChange={event => setFolder(event.target.value)} className="input mt-1" disabled={uploading}>
                <option value="University">University</option>
                <option value="Jersey Day">Jersey Day</option>
                <option value="GC Birthday">GC Birthday</option>
                <option value="Field Trips">Field Trips</option>
                <option value="Campus Leadership">Campus Leadership</option>
                <option value="Campus Events">Campus Events</option>
                <option value="Uploaded Photos">Uploaded Photos</option>
              </select>
            </label>
            <label className="label md:col-span-2">Description
              <textarea value={description} onChange={event => setDescription(event.target.value)} rows={3} className="input mt-1 resize-none" disabled={uploading} />
            </label>
            <div className="flex items-center gap-4 md:col-span-2">
              <label className="btn btn-primary cursor-pointer">
                <Upload className="h-4 w-4" />{uploading ? t('upload.uploading') : t('upload.chooseFile')}
                <input type="file" onChange={handlePhotoUpload} disabled={uploading} className="hidden" />
              </label>
              <span className="text-sm text-text-tertiary">{t('upload.anyFileHint')}</span>
            </div>
          </div>
        </section>
      )}

      <section aria-label="Media albums">
        <div className="mb-5 flex items-center gap-3">
          <ImageIcon className="h-5 w-5 text-primary-600" />
          <h2 className="editorial-title text-2xl">Archives & Albums</h2>
        </div>
        <div className="space-y-4">
          {folders.map(folderName => {
            const assets = [...albumAssets, ...uploadedAssets].filter(asset => asset.folder === folderName);
            const open = Boolean(openFolders[folderName]);
            const cover = assets.find(asset => asset.type === 'image') || assets[0];
            if (!cover) return null;
            return (
              <section key={folderName} className="card overflow-hidden">
                <button type="button" onClick={() => setOpenFolders(current => ({ ...current, [folderName]: !current[folderName] }))} aria-expanded={open} className="flex w-full items-center gap-4 p-4 text-left hover:bg-surface-sunken sm:p-5">
                  {cover.type === 'image' ? <img src={cover.path} alt="" onError={handleImageError} className="h-20 w-28 rounded-md object-cover object-[50%_25%]" /> : <FileText className="h-10 w-10 text-primary-600" />}
                  <span className="min-w-0 flex-1"><strong className="block text-lg">{folderName}</strong><span className="text-sm text-text-tertiary tabular-nums">{assets.length} items</span></span>
                  {open ? <Minus className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
                </button>
                <div className={`album-expand ${open ? 'album-expand-open' : ''}`} aria-hidden={!open}>
                  <div className="grid gap-4 border-t border-border bg-surface-sunken p-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {assets.map(renderAsset)}
                  </div>
                  <AlbumScheduleSummary
                    folder={folder}
                    assets={assets}
                    expanded={schedulePreviewFolder === folder}
                    onToggle={() => setSchedulePreviewFolder(current => current === folder ? null : folder)}
                  />
                </div>
              </section>
            );
          })}
          {loading && <p className="text-sm text-text-tertiary">Loading uploaded photos...</p>}
          {!loading && uploadedAssets.length > 0 && (
            <section className="card album-expand-open p-5">
              <h3 className="mb-4 text-lg font-semibold">Uploaded Department Media</h3>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {uploadedAssets.map((photo, index) => {
                  const uploaded = photos.find(item => item.id === photo.id);
                  return (
                    <div className="media-tile media-tile-stagger" key={photo.id} style={{ '--tile-index': index } as TileStyle}>
                      {photo.type === 'image' ? (
                        <button type="button" className="w-full text-left" onClick={() => setLightboxIndex(localPhotos.length + uploadedPhotos.findIndex(item => item.id === photo.id))}>
                          <img src={photo.path} alt={photo.title} onError={handleImageError} className="aspect-square w-full rounded-lg object-cover object-[50%_25%]" />
                        </button>
                      ) : photo.type === 'video' ? (
                        <video src={photo.path} controls preload="metadata" playsInline className="aspect-video w-full rounded-lg bg-black object-cover" aria-label={photo.title} />
                      ) : (
                        <a href={photo.path} download={uploaded?.filename || photo.title} className="flex aspect-square items-center justify-center gap-2 rounded-lg border border-border p-4 text-sm font-medium hover:border-primary-500">
                          <FileText className="h-6 w-6 text-primary-600" />{photo.title}
                        </a>
                      )}
                      <h4 className="mt-2 font-medium">{photo.title}</h4>
                      {uploaded && <div className="mt-2 flex gap-3 text-xs text-text-tertiary"><span className="inline-flex items-center gap-1"><User className="h-3 w-3" />{uploaded.uploadedBy}</span><span className="inline-flex items-center gap-1"><Calendar className="h-3 w-3" />{formatDate(uploaded.uploadedAt)}</span><span>{getCategoryLabel(uploaded.category)}</span></div>}
                      {isAdmin && uploaded && (
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          {editingFolderId === uploaded.id ? (
                            <>
                              <input aria-label="Uploaded item folder" value={folderDraft} onChange={event => setFolderDraft(event.target.value)} className="input min-w-0 flex-1" maxLength={120} />
                              <button type="button" onClick={() => void saveFolder(uploaded.id)} disabled={savingFolder} className="btn btn-secondary px-2 py-2" aria-label="Save folder"><Check className="h-4 w-4" /></button>
                              <button type="button" onClick={() => setEditingFolderId(null)} disabled={savingFolder} className="btn btn-secondary px-2 py-2" aria-label="Cancel folder edit"><X className="h-4 w-4" /></button>
                            </>
                          ) : (
                            <>
                              <button type="button" onClick={() => { setEditingFolderId(uploaded.id); setFolderDraft(uploaded.folder || 'Uploaded Photos'); }} className="btn btn-secondary px-2 py-2"><Pencil className="h-4 w-4" />Edit folder</button>
                              <button type="button" onClick={() => void deleteUpload(uploaded.id)} className="btn btn-secondary px-2 py-2" aria-label={`Delete ${uploaded.filename}`}><Trash2 className="h-4 w-4" /></button>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}
          {!loading && uploadedAssets.length === 0 && <p className="text-sm text-text-tertiary">No user-uploaded media yet.</p>}
        </div>
      </section>

      {lightboxIndex !== null && activeLightboxPhoto && (
        <div className="fixed inset-0 z-50 flex flex-col bg-black/95 text-white" role="dialog" aria-modal="true" aria-label={`Image viewer: ${activeLightboxPhoto.title}`}>
          <div className="flex items-center justify-between gap-4 p-4">
            <p className="truncate font-medium">{activeLightboxPhoto.title}</p>
            <div className="flex items-center gap-2">
              <button type="button" className="lightbox-control" onClick={() => setZoomLevel(zoom - 0.5)} aria-label="Zoom out"><Minus className="h-5 w-5" /></button>
              <div className="flex rounded-md border border-white/30 p-1" aria-label="Zoom level">
                {[1, 1.5, 2].map(level => <button key={level} type="button" onClick={() => setZoomLevel(level)} className={`rounded px-2 py-1 text-sm ${zoom === level ? 'bg-white text-black' : ''}`}>{level}x</button>)}
              </div>
              <button type="button" className="lightbox-control" onClick={() => setZoomLevel(zoom + 0.5)} aria-label="Zoom in"><Plus className="h-5 w-5" /></button>
              <a href={activeLightboxPhoto.path} download className="lightbox-control" aria-label="Download image"><Download className="h-5 w-5" /></a>
              <button type="button" className="lightbox-control" onClick={() => setLightboxIndex(null)} aria-label="Close image viewer"><X className="h-5 w-5" /></button>
            </div>
          </div>
          <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden">
            <button type="button" className="lightbox-control absolute left-3 z-10" onClick={() => moveLightbox(-1)} aria-label="Previous image"><ChevronLeft className="h-7 w-7" /></button>
            <img
              src={activeLightboxPhoto.path}
              alt={activeLightboxPhoto.title}
              onError={handleImageError}
              draggable={false}
              className={`max-h-full max-w-[85vw] select-none object-contain ${zoom > 1 ? 'cursor-grab active:cursor-grabbing' : ''}`}
              style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`, touchAction: 'none' }}
              onPointerDown={event => {
                if (zoom <= 1) return;
                event.currentTarget.setPointerCapture(event.pointerId);
                dragStart.current = { x: event.clientX, y: event.clientY, panX: pan.x, panY: pan.y };
              }}
              onPointerMove={event => {
                if (!dragStart.current) return;
                setPan({ x: dragStart.current.panX + event.clientX - dragStart.current.x, y: dragStart.current.panY + event.clientY - dragStart.current.y });
              }}
              onPointerUp={() => { dragStart.current = null; }}
              onPointerCancel={() => { dragStart.current = null; }}
            />
            <button type="button" className="lightbox-control absolute right-3 z-10" onClick={() => moveLightbox(1)} aria-label="Next image"><ChevronRight className="h-7 w-7" /></button>
          </div>
          <p className="p-3 text-center text-sm text-white/70">{lightboxIndex + 1} / {lightboxPhotos.length} · Drag to pan when zoomed</p>
        </div>
      )}
    </div>
  );
}

function AlbumScheduleSummary({ folder, assets, expanded, onToggle }: {
  folder: string;
  assets: AlbumAsset[];
  expanded: boolean;
  onToggle: () => void;
}) {
  const collectionLabel = folder === 'University' ? 'Academic resources and calendar' : 'Department media archive';
  const summaryText = [
    `Album: ${folder}`,
    `Term / collection: ${collectionLabel}`,
    'Itinerary / sessions:',
    ...assets.map((asset, index) => `${index + 1}. ${asset.title} (${asset.type})`),
  ].join('\n');
  const downloadHref = `data:text/plain;charset=utf-8,${encodeURIComponent(summaryText)}`;
  const filename = `${folder.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-schedule-summary.txt`;

  return (
    <section className="border-t border-border p-4" aria-label={`${folder} schedule summary`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-primary-600" />
          <h3 className="font-semibold">Schedule / itinerary summary</h3>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn btn-secondary px-3 py-2" aria-expanded={expanded} onClick={onToggle}>
            {expanded ? 'Hide preview' : 'Preview schedule'}
          </button>
          <a className="btn btn-secondary px-3 py-2" href={downloadHref} download={filename}>
            <Download className="h-4 w-4" />Download summary
          </a>
        </div>
      </div>
      {expanded && (
        <div className="mt-4 grid gap-4 rounded-lg border border-border bg-surface-sunken p-4 sm:grid-cols-[minmax(10rem,0.65fr)_minmax(0,1.35fr)]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-text-tertiary">Term / collection</p>
            <p className="mt-1 text-sm font-medium">{collectionLabel}</p>
            <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-text-tertiary">Album</p>
            <p className="mt-1 text-sm font-medium">{folder}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-text-tertiary">Itinerary / sessions</p>
            <ol className="mt-2 grid gap-2 sm:grid-cols-2">
              {assets.map((asset, index) => (
                <li key={asset.id} className="rounded-md border border-border bg-surface-elevated px-3 py-2 text-sm">
                  <span className="mr-2 tabular-nums text-text-tertiary">{String(index + 1).padStart(2, '0')}</span>
                  {asset.title}
                  <span className="ml-2 text-xs text-text-tertiary">({asset.type})</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </section>
  );
}
