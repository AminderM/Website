import React from 'react';
import { useNavigate } from 'react-router-dom';

const BackToTools: React.FC = () => {
  const navigate = useNavigate();

  return (
    <button type="button" onClick={() => navigate('/tools')} className="mk-backlink">
      <span aria-hidden="true">←</span> Back to tools
    </button>
  );
};

export default BackToTools;
