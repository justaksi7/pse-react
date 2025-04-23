// src/components/AlgorithmCard.tsx
import { Link } from "react-router-dom";

interface AlgorithmCardProps {
  title: string;
  description: string;
  link: string;
}

export default function AlgorithmCard({ title, description, link }: AlgorithmCardProps) {
  return (
    <Link to={link} className="algorithm-card">
      <h2>{title}</h2>
      <p>{description}</p>
    </Link>
  );
}
