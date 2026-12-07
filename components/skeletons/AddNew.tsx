export default function AddFormLoading() {
  return (
    <div className="animate-pulse">
      {/* Loading message on the top of the page */}
      <div
        className="
          text-center text-2xl font-bold
          text-gray-200 dark:text-gray-500/75
          my-3
        "
      >
        Loading add form...
      </div>

      {/* Wrapper for the add new graphics card form */}
      <div
        className="
          flex flex-col
          min-w-[300px] max-w-[400px]
          mx-auto
          rounded-xl
          bg-black/75
          p-2
        "
      >
        {/* Form rows */}
        {renderFormRow()}
        {renderFormRow()}
        {renderFormRow()}
        {renderFormRow()}
        {renderFormRow()}
        {renderFormRow()}
        {renderFormRow()}
        {renderFormRow()}
        {renderFormRow()}
        {renderFormRow()}
        {renderFormRow()}
        {renderFormRow()}

        {/* Add button */}
        <div
          className="
            h-[60px] w-[80%]
            bg-gray-700 dark:bg-gray-900/75
            border-1 border-gray-700/25
            rounded-xl
            mt-2 mx-auto
          "
        />
      </div>
    </div>
  );
}

function renderFormRow() {
  return (
    <div className="mx-auto bg-gray-600 dark:bg-gray-900/75 rounded w-[80%] h-[50px] sm:h-[35px] my-4" />
  );
}
