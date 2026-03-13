export function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 space-y-4">
      <div className="card">
        <h2 className="text-xl font-semibold">About KASAMA</h2>
        <p className="mt-3 text-sm text-slate-700">
          KASAMA is a smart AI-powered logistics security web system developed to
          detect suspicious delivery requests before they are processed. The
          platform helps logistics operators monitor delivery submissions,
          identify unusual patterns, and improve decision-making by analyzing
          request data through an automated risk evaluation process.
        </p>
      </div>

      <div className="card">
        <h3 className="text-base font-semibold">How Artificial Intelligence Works in KASAMA</h3>

        <p className="mt-3 text-sm text-slate-700">
          KASAMA integrates artificial intelligence techniques to evaluate
          delivery requests and detect suspicious activity within the logistics
          system. When a delivery request is submitted, the system analyzes
          several attributes including sender information, receiver details,
          package description, declared value, contact numbers, delivery
          addresses, and request submission patterns.
        </p>

        <p className="mt-3 text-sm text-slate-700">
          The AI system processes these inputs through a risk evaluation model
          that identifies patterns commonly associated with suspicious or
          fraudulent delivery transactions. Factors such as unusually high
          package value, incomplete contact information, repeated submissions
          within a short time frame, vague delivery locations, and suspicious
          keywords in package descriptions are analyzed to determine the
          likelihood of risk.
        </p>

        <p className="mt-3 text-sm text-slate-700">
          Based on this analysis, the system calculates a risk score ranging from
          0 to 100 for each delivery request. Requests with higher risk scores
          are automatically flagged by the AI system for further verification.
          This allows administrators to focus on high-risk transactions while
          ensuring that legitimate requests continue through the system
          efficiently.
        </p>

        <p className="mt-3 text-sm text-slate-700">
          By combining automated pattern detection with structured data
          analysis, KASAMA demonstrates how artificial intelligence can be used
          to enhance logistics security, reduce fraudulent activities, and
          support safer and more reliable delivery operations.
        </p>
      </div>
    </div>
  );
}