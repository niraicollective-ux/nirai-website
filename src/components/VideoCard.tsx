import React from 'react';

interface VideoCardProps {
    title?: string;
    clientName?: string;
    videoUrl: string;
    description?: string;
    testimonialText?: string;
}

const VideoCard: React.FC<VideoCardProps> = ({
    title,
    clientName,
    videoUrl,
    description,
    testimonialText
}) => {
    // Extract video ID from YouTube URL (supports watch?v= and youtu.be/)
    const getVideoId = (url: string) => {
        const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
        const match = url.match(regExp);
        return (match && match[2].length === 11) ? match[2] : null;
    };

    const videoId = getVideoId(videoUrl);

    return (
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden transition-all duration-300 hover:shadow-2xl group border border-primary-black/5 hover:border-primary-beige/30">
            <div className="aspect-video relative overflow-hidden">
                {videoId ? (
                    <iframe
                        className="w-full h-full"
                        src={`https://www.youtube.com/embed/${videoId}`}
                        title={title || clientName}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                    ></iframe>
                ) : (
                    <div className="w-full h-full bg-primary-beige/20 flex items-center justify-center text-primary-black/40 italic">
                        Invalid Video URL
                    </div>
                )}
            </div>

            <div className="p-6">
                {title && (
                    <h3 className="text-xl font-medium text-primary-black mb-2 tracking-tight">
                        {title}
                    </h3>
                )}
                {clientName && (
                    <h3 className="text-xl font-medium text-primary-black mb-1">
                        {clientName}
                    </h3>
                )}
                {description && (
                    <p className="text-sm text-primary-black/70 italic line-clamp-2">
                        {description}
                    </p>
                )}
                {testimonialText && (
                    <blockquote className="text-sm text-primary-black/80 italic border-l-2 border-primary-beige pl-4 mt-2">
                        "{testimonialText}"
                    </blockquote>
                )}
            </div>
        </div>
    );
};

export default VideoCard;
