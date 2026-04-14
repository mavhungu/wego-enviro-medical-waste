import { Link } from '@inertiajs/react';
//import AppLogoIcon from './app-logo-icon';

export default function AppLogo() {
    return (
        <>
            <div className="flex aspect-square size-8 items-center justify-center rounded-md">
                {/*<AppLogoIcon className="size-5 fill-current text-white dark:text-black" />*/}
                <Link href="/dashboard" className="size-5 fill-current text-white dark:text-black">
                    <img src="/we_logo.png" alt="wego-logo" />
                </Link>
            </div>
            <div className="ml-1 grid flex-1 text-left text-sm">
                <span className="mb-0.5 truncate leading-none font-semibold">Wego Enviro Solutions</span>
            </div>
        </>
    );
}
