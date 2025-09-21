interface FalconLogoProps {
  className?: string;
}

export default function FalconLogo({ className = "w-8 h-8" }: FalconLogoProps) {
  return (
    <div className={`${className} flex items-center justify-center`}>
      <svg 
        viewBox="0 0 2823 2709" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        <path 
          d="M1623.7 1515.13V612.121L2246.17 889.951L1623.7 1515.13ZM435.33 2708.67L1198.72 1271.29L1533.59 1605.7L435.33 2708.67ZM0 0L1570.88 570.246V1568.18L0 0ZM2564.58 570.246H1659.69L2823 1089.44L2564.58 570.246Z" 
          fill="#8C52FF"
        />
      </svg>
    </div>
  );
}