interface FalconLogoProps {
  className?: string;
}

export default function FalconLogo({ className = "w-8 h-8" }: FalconLogoProps) {
  return (
    <svg 
      className={className} 
      viewBox="0 0 32 32" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
    >
      <path 
        d="M16 2L26 12L16 22L6 12L16 2Z" 
        fill="#8C52FF" 
        stroke="#8C52FF" 
        strokeWidth="1.5" 
        strokeLinejoin="round"
      />
      <path 
        d="M16 8L20 12L16 16L12 12L16 8Z" 
        fill="white" 
        stroke="white" 
        strokeWidth="0.5"
      />
      <circle 
        cx="16" 
        cy="26" 
        r="3" 
        fill="#8C52FF" 
        stroke="#8C52FF" 
        strokeWidth="1"
      />
    </svg>
  );
}