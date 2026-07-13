import LoaderIcon from "./LoaderIcon";

export default function NavigationLoader() {
  return (
    <div className="nav-loader" aria-live="polite" aria-busy="true">
      <div className="loader-content loader-content--sm">
        <div className="loader-ring" />
        <div className="loader-ring-inner" />
        <LoaderIcon />
      </div>
      <p className="nav-loader-text">Loading...</p>
    </div>
  );
}
