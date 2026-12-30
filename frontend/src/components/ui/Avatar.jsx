import { cn, getImageUrl, getInitials } from '../../utils/helpers';

const SIZES = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-14 w-14 text-lg',
  xl: 'h-24 w-24 text-2xl',
};

export const Avatar = ({ src, name, size = 'md', className = '' }) => {
  const imageUrl = getImageUrl(src);
  return (
    <div
      className={cn(
        'relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-brand-500 to-indigo-600 font-semibold text-white ring-2 ring-white',
        SIZES[size],
        className
      )}
    >
      {imageUrl ? (
        <img
          src={imageUrl}
          alt={name || 'User avatar'}
          className="h-full w-full object-cover"
          referrerPolicy="no-referrer"
        />
      ) : (
        <span>{getInitials(name)}</span>
      )}
    </div>
  );
};
