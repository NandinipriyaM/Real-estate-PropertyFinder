import React from 'react';
import { usePropertyContext } from '../context/PropertyContext';
import SavedSearchCard from '../components/SavedSearchCard';
import { useNavigate } from 'react-router-dom';
import '../styles/filters.css';

function SavedSearchesPage() {
  const { savedSearches, handleLoadSearch, handleDeleteSearch } = usePropertyContext();
  const navigate = useNavigate();

  const onLoad = (search) => {
    handleLoadSearch(search);
    navigate('/');
  };

  return (
    <div className="saved-searches-page">
      <h1>Saved Searches</h1>
      {savedSearches.length === 0 ? (
        <div className="no-saved-searches" data-testid="no-saved-searches">
          <p>No saved searches yet</p>
          <button onClick={() => navigate('/')} className="back-btn">
            Start Searching
          </button>
        </div>
      ) : (
        <div className="saved-searches-list">
          {savedSearches.map(search => (
            <SavedSearchCard
              key={search.id}
              search={search}
              onLoad={onLoad}
              onDelete={handleDeleteSearch}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default SavedSearchesPage;