const SearchBar = ({ input, setInput, onSubmit }) => (
  <form className="searchbar" onSubmit={onSubmit}>
    <input
      type="text"
      placeholder="Search city..."
      value={input}
      onChange={(e) => setInput(e.target.value)}
    />
    <button type="submit">Search</button>
  </form>
);