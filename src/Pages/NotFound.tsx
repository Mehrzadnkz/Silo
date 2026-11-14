// import ICON from "@/assets/images/404.svg";
import ICON from "@/assets/Images/404.svg";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

export default function Not_Found() {
  const { t } = useTranslation();
  const Logo =
    ICON ||
    "https://user-images.githubusercontent.com/43953425/166269493-acd08ccb-4df3-4474-95c7-ad1034d3c070.svg";
  return (
    <>
      <div className="h-screen w-screen bg-gray-200 dark:bg-gray-800 text-gray-800 dark:text-gray-200 flex items-center">
        <div className="container flex flex-col md:flex-row items-center justify-between px-5">
          <div className="w-full lg:w-1/2 mx-8">
            <div className="text-7xl text-green-500 font-dark font-extrabold mb-8">
              {" "}
              404
            </div>
            <p className="text-2xl md:text-3xl font-light leading-normal mb-8">
              {t("404.paragraph")}
            </p>

            <Link
              to={"/"}
              className="px-5 inline py-3 text-sm font-medium leading-5 shadow-2xl transition-all duration-400 border border-transparent rounded-lg focus:outline-none bg-green-600 active:bg-red-600 hover:bg-red-700"
            >
              {t("404.btn")}
            </Link>
          </div>
          <div className="w-full lg:flex lg:justify-end lg:w-1/2 mx-5 my-12">
            <img src={Logo} alt="صفحه مورد نظر پیدا نشد" />
          </div>
        </div>
      </div>
    </>
  );
}
