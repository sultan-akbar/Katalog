export default function CipratanCat() {
    return (
        <div aria-hidden className="absolute inset-0">
            <img
                src="/images/cipratan-merah.webp"
                alt=""
                className="absolute inset-y-0 left-0 h-full w-[70%] object-cover object-[left_40%] mix-blend-multiply"
                style={{
                    WebkitMaskImage:
                        'linear-gradient(to right, #000 78%, transparent 100%)',
                    maskImage:
                        'linear-gradient(to right, #000 78%, transparent 100%)',
                }}
            />
            <img
                src="/images/cipratan-biru.webp"
                alt=""
                className="absolute inset-y-0 right-0 h-full w-[46%] object-cover object-[right_55%] mix-blend-multiply"
                style={{
                    WebkitMaskImage:
                        'linear-gradient(to left, #000 60%, transparent 100%)',
                    maskImage:
                        'linear-gradient(to left, #000 60%, transparent 100%)',
                }}
            />
        </div>
    );
}
