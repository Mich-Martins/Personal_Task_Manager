
function StatCard({ title, value, description, icon: Icon, iconBg, iconColor }) {
  return (
    <div className="rounded-2xl border border-[#EDEAE7] bg-white p-5 shadow-sm">

      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-[#77716D]">
            {title}
          </p>

          <h2 className="mt-3 text-3xl font-bold text-[#090604]">
            {value}
          </h2>
        </div>

        <div className={`rounded-xl p-3 ${iconBg} ${iconColor}`}>
          <Icon size={22} />
        </div>
      </div>

      <p className="mt-4 text-xs text-[#9A9BA3]">
        {description}
      </p>

    </div>
  );
}

export default StatCard;
