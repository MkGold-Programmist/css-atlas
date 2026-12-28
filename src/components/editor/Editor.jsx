import React from "react";
const LazyEditor = React.lazy(() => import("./Code.jsx"));
export function Code(props) {
  return (
    <React.Suspense fallback={<pre>{props.text}</pre>}>
      <LazyEditor {...props} />
    </React.Suspense>
  );
}
