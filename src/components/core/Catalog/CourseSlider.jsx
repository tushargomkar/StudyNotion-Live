import React from 'react'
import {Swiper,SwiperSlide} from 'swiper/react'
import "swiper/css"
import "swiper/css/free-mode"
import "swiper/css/pagination"
// import "swiper/css/navigation"
import {FreeMode,Pagination,} from 'swiper/modules'
import CourseCardCatalog from './CourseCardCatalog'

const CourseSlider = ({Courses}) => {
  //console.log('This is from thhe sslider',Courses);
  return (
    <>
        {
            Courses?.length ? (
                <Swiper
                slidesPerView={1}
                spaceBetween={25}
                pagination={true}
                 loop={true}
                 modules={[FreeMode,Pagination]}              
                 breakpoints={
                  {
                    1024:{slidesPerView:3,}
                  }
                 }
                 className='max-h-[30rem]'
                >
                     {Courses?.map((course, i) => (
                      <SwiperSlide key={i}>
                        <CourseCardCatalog course={course} Height={"h-[250px]"} />
                      </SwiperSlide>
                     ))}
                </Swiper>
            )          
            
            :          
            
            (
              <p className="text-xl text-richblack-5">No Course Found</p>
            )   
        }
    </>
  )
}

export default CourseSlider