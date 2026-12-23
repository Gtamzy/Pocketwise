interface PocketwiseLogoProps {
  size?: number;
  showWordmark?: boolean;
}

/**
 * Pocketwise official logo mark: soft lavender flap peeking from a
 * violet pocket shield containing a bold rounded white "P".
 */
export function PocketwiseLogo({size = 34, showWordmark = true}: PocketwiseLogoProps) {
  return (
    <div className="flex items-center gap-2.5 shrink-0">
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Soft lavender card peeking out the top */}
        <path
          d="M25 22V16.5C25 10.701 29.701 6 35.5 6H64.5C70.299 6 75 10.701 75 16.5V22H25Z"
          fill="#C4B5FD"
        />
        {/* Violet pocket / shield body */}
        <path
          d="M9 28C9 23.5817 12.5817 20 17 20H83C87.4183 20 91 23.5817 91 28V52C91 74.5 72.5 88.2 51.6 93.8C50.55 94.08 49.45 94.08 48.4 93.8C27.5 88.2 9 74.5 9 52V28Z"
          fill="#8B5CF6"
        />
        {/* Bold rounded white P */}
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M34 38.5C34 35.4624 36.4624 33 39.5 33H52.5C61.6127 33 68 38.8203 68 47.7C68 56.5797 61.6127 62.4 52.5 62.4H44V70.5C44 73.5376 41.5376 76 38.5 76C35.9 76 34 73.8 34 70.5V38.5ZM44 42.2V53.2H52C56.2 53.2 58.6 51.1 58.6 47.7C58.6 44.3 56.2 42.2 52 42.2H44Z"
          fill="#FFFFFF"
        />
      </svg>
      {showWordmark && (
        <span
          className="text-[20px] font-bold tracking-[-0.03em] whitespace-nowrap leading-none"
          style={{color: 'var(--pw-text)'}}
        >
          Pocketwise
        </span>
      )}
    </div>
  );
}
