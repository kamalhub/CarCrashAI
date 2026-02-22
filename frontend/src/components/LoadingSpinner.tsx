export function LoadingSpinner() {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
      <div className="inline-block w-10 h-10 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin mb-4" />
      <h3 className="text-lg font-semibold text-gray-800">
        Analyzing your vehicle...
      </h3>
      <p className="text-sm text-gray-500 mt-2">
        Our AI is inspecting the image for damage. This usually takes 10-20
        seconds.
      </p>
    </div>
  );
}
