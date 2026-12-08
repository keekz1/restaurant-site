
type BrandProps = {
    iconClass?: string;
    className?: string;
    name: string;
    logo: string;
};

export default function Brand({ iconClass = "h-10 w-10", className = "", name, logo }: BrandProps) {
    return (
        <span className={`inline-flex items-center gap-3 ${className}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logo} alt="" className={`${iconClass} object-contain`} />
            <span>{name}</span>
        </span>
    );
}