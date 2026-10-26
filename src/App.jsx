import Home from "./templates/Home";

function App() {
  return (
    <>
      <header id="masthead" className="site-header">
        <div className="site-branding">
          <p className="site-title">
            <a href="/">scott.</a>
          </p>
        </div>
        <nav className="site-navigation"></nav>
      </header>
      <Home />
    </>
  );
}

export default App;
