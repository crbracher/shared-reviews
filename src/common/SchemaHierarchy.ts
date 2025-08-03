/**
 * Copyright 2025 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

/**
 * @fileoverview captures the schema hierarchy of schema.org types.
 */

import {getAnyFromJSON, sortedInsert} from './Common';

type HierarchyMap = Map<string, string[]>;

/** type for holding the hierarchy map and reverse map. */
export declare interface HierarchyMaps {
  hierarchyMap: HierarchyMap;
  reverseMap: HierarchyMap;
}

/**
 * Builds a map of schema.org types.
 */
export function buildMaps(): HierarchyMaps {
  const hierarchyMap: HierarchyMap = new Map();
  const reverseMap: HierarchyMap = new Map();
  inflate(hierarchy, hierarchyMap, reverseMap, '');
  return {'hierarchyMap': hierarchyMap, 'reverseMap': reverseMap};
}

function inflate(
  jsonObject: object,
  hierarchyMap: HierarchyMap,
  reverseMap: HierarchyMap,
  parentType: string,
) {
  const keys = Object.keys(jsonObject).sort();
  for (const key of keys) {
    if (parentType !== '') {
      // reverse map - looks from derived types to the base types
      if (!reverseMap.has(key)) {
        reverseMap.set(key, []);
      }
      const reverseArray = reverseMap.get(key)!;
      if (!reverseArray.includes(parentType)) {
        sortedInsert(reverseArray, parentType);
      }
      // hierarchy map - looks from base types to derived types
      if (!hierarchyMap.has(parentType)) {
        hierarchyMap.set(parentType, []);
      }
      const array = hierarchyMap.get(parentType)!;
      if (!array.includes(key)) {
        array.push(key);
      }
    }
    const value = getAnyFromJSON(key, jsonObject);
    if (typeof value === 'object') {
      inflate(value, hierarchyMap, reverseMap, key);
    }
  }
}

/**
 * The schema hierarchy.
 * Pulled from https://schema.org/docs/full.html using ai studio, 3/24/2025.
 * TODO: update this periodically.
 * Note that there are some omissions. Also note to remove intangible types on wperiodic updates.
 */
const hierarchy = {
  'Thing': {
    'Action': {
      'AchieveAction': {
        'LoseAction': {},
        'TieAction': {},
        'WinAction': {},
      },
      'AssessAction': {
        'ChooseAction': {
          'VoteAction': {},
        },
        'DiscoverAction': {},
        'ReactAction': {
          'AgreeAction': {},
          'DisagreeAction': {},
          'EndorseAction': {},
        },
      },
      'ConsumeAction': {
        'DrinkAction': {},
        'EatAction': {},
        'InstallAction': {},
        'ListenAction': {},
        'ReadAction': {},
        'UseAction': {},
      },
      'ControlAction': {
        'ActivateAction': {},
        'DeactivateAction': {},
        'ResumeAction': {},
        'SuspendAction': {},
      },
      'CreateAction': {
        'BlogPosting': {},
        'CookAction': {},
        'FilmAction': {},
        'PhotographAction': {},
        'ReceiveAction': {},
      },
      'FindAction': {
        'LocateAction': {
          'TrackAction': {},
        },
        'SearchAction': {},
      },
      'InteractAction': {
        'BefriendAction': {},
        'CommunicateAction': {
          'AskAction': {},
          'CheckAction': {},
          'InformAction': {
            'ConfirmAction': {},
            'RejectAction': {},
          },
          'ShareAction': {},
        },
        'InviteAction': {},
        'JoinAction': {},
        'LeaveAction': {},
        'SubscribeAction': {},
        'UnsubscribeAction': {},
      },
      'MoveAction': {
        'ArriveAction': {},
        'DepartAction': {},
        'TravelAction': {},
      },
      'OrganizeAction': {
        'AllocateAction': {},
        'ApplyAction': {},
        'AssignAction': {},
        'BookmarkAction': {},
        'PlanAction': {
          'ScheduleAction': {},
        },
        'ReserveAction': {},
      },
      'TradeAction': {
        'AcceptAction': {},
        'BidAction': {},
        'BuyAction': {},
        'DonateAction': {},
        'GiveAction': {},
        'OfferAction': {},
        'PayAction': {},
        'ReceiveAction': {},
        'RentAction': {},
        'ReturnAction': {},
        'SellAction': {},
      },
      'TransferAction': {
        'DownloadAction': {},
        'GiveAction': {},
        'InstallAction': {},
        'ReceiveAction': {},
        'ReturnAction': {},
        'SendAction': {},
      },
      'UpdateAction': {},
      'WatchAction': {
        'ViewAction': {
          'StreamAction': {},
        },
      },
    },
    'CreativeWork': {
      'AmpStory': {},
      'Article': {
        'AdvertiserContentArticle': {},
        'NewsArticle': {
          'AnalysisNewsArticle': {},
          'AskPublicNewsArticle': {},
          'BackgroundNewsArticle': {},
          'OpinionNewsArticle': {},
          'ReportageNewsArticle': {},
          'ReviewNewsArticle': {},
        },
        'Report': {},
        'SatiricArticle': {},
        'ScholarlyArticle': {},
        'SocialMediaPosting': {
          'BlogPosting': {
            'LiveBlogPosting': {},
          },
          'DiscussionForumPosting': {},
        },
        'TechArticle': {
          'APIReference': {},
        },
      },
      'Atlas': {},
      'Blog': {},
      'Book': {
        'Audiobook': {},
      },
      'Chapter': {},
      'Claim': {},
      'Clip': {
        'MovieClip': {},
        'RadioClip': {},
        'TVClip': {},
        'VideoGameClip': {},
      },
      'Code': {},
      'ComicStory': {
        'ComicCoverArt': {},
      },
      'Comment': {
        'Answer': {},
        'CorrectionComment': {},
        'Question': {},
      },
      'Conversation': {},
      'Course': {},
      'CreativeWorkSeason': {
        'PodcastSeason': {},
        'RadioSeason': {},
        'TVSeason': {},
      },
      'CreativeWorkSeries': {
        'BookSeries': {},
        'MovieSeries': {},
        'Periodical': {
          'ComicSeries': {},
          'Newspaper': {},
        },
        'PodcastSeries': {},
        'RadioSeries': {},
        'TVSeries': {},
      },
      'DataCatalog': {},
      'Dataset': {
        'DataFeed': {
          'CompleteDataFeed': {},
        },
      },
      'Diet': {},
      'DigitalDocument': {
        'NoteDigitalDocument': {},
        'PresentationDigitalDocument': {},
        'SpreadsheetDigitalDocument': {},
        'TextDigitalDocument': {},
      },
      'Drawing': {},
      'Episode': {
        'PodcastEpisode': {},
        'RadioEpisode': {},
        'TVEpisode': {},
      },
      'ExercisePlan': {},
      'Game': {
        'VideoGame': {},
      },
      'Guide': {},
      'HowTo': {
        'Recipe': {},
      },
      'HowToDirection': {},
      'HowToSection': {},
      'HowToStep': {},
      'HowToTip': {},
      'HyperToc': {},
      'HyperTocEntry': {},
      'Legislation': {
        'LegislationObject': {},
      },
      'Manuscript': {},
      'Map': {},
      'MediaObject': {
        '3DModel': {},
        'AudioObject': {
          'AudioObjectSnapshot': {},
          'Audiobook': {},
        },
        'DataDownload': {},
        'ImageObject': {
          'Barcode': {},
          'ImageObjectSnapshot': {},
        },
        'LegislationObject': {},
        'MusicVideoObject': {},
        'TextObject': {},
        'VideoObject': {
          'VideoObjectSnapshot': {},
        },
      },
      'MediaReviewItem': {},
      'Menu': {},
      'MenuSection': {},
      'Message': {
        'EmailMessage': {},
      },
      'Movie': {},
      'MusicComposition': {},
      'MusicPlaylist': {
        'MusicAlbum': {},
        'MusicRelease': {},
      },
      'MusicRecording': {},
      'Painting': {},
      'Photograph': {},
      'Play': {},
      'Poster': {},
      'Quotation': {},
      'Review': {
        'ClaimReview': {},
        'CriticReview': {
          'ReviewNewsArticle': {},
        },
        'EmployerReview': {},
        'MediaReview': {},
        'UserReview': {},
      },
      'Scupture': {},
      'SheetMusic': {},
      'ShortStory': {},
      'SoftwareApplication': {
        'MobileApplication': {},
        'VideoGame': {},
        'WebApplication': {},
      },
      'SoftwareSourceCode': {},
      'SpecialAnnouncement': {},
      'Statement': {},
      'TVSeason': {},
      'TVSeries': {},
      'Thesis': {},
      'VisualArtWork': {
        'CoverArt': {
          'ComicCoverArt': {},
        },
      },
      'WebContent': {},
      'WebPage': {
        'AboutPage': {},
        'CheckoutPage': {},
        'CollectionPage': {
          'MediaGallery': {},
        },
        'ContactPage': {},
        'FAQPage': {},
        'ItemPage': {},
        'MedicalWebPage': {},
        'ProfilePage': {},
        'QAPage': {},
        'RealEstateListing': {},
        'SearchResultsPage': {},
      },
      'WebPageElement': {
        'SiteNavigationElement': {},
        'Table': {},
        'WPAdBlock': {},
        'WPFooter': {},
        'WPHeader': {},
        'WPSideBar': {},
      },
      'WebSite': {},
    },
    'Event': {
      'BusinessEvent': {},
      'ChildrensEvent': {},
      'ComedyEvent': {},
      'CourseInstance': {},
      'DanceEvent': {},
      'DeliveryEvent': {},
      'EducationEvent': {},
      'EventSeries': {},
      'ExhibitionEvent': {},
      'Festival': {},
      'FoodEvent': {},
      'Hackathon': {},
      'LiteraryEvent': {},
      'MusicEvent': {},
      'PublicationEvent': {
        'BroadcastEvent': {},
        'OnDemandEvent': {},
      },
      'SaleEvent': {},
      'ScreeningEvent': {},
      'SocialEvent': {},
      'SportsEvent': {},
      'TheaterEvent': {},
      'UserInteraction': {
        'UserBlocks': {},
        'UserCheckins': {},
        'UserComments': {},
        'UserDownloads': {},
        'UserLikes': {},
        'UserPageVisits': {},
        'UserPlays': {},
        'UserPlusOnes': {},
        'UserTweets': {},
      },
      'VisualArtsEvent': {},
    },
    'MedicalEntity': {
      'MedicalCode': {},
    },
    'Organization': {
      'Airline': {},
      'Consortium': {},
      'Corporation': {},
      'EducationalOrganization': {
        'CollegeOrUniversity': {},
        'ElementarySchool': {},
        'HighSchool': {},
        'MiddleSchool': {},
        'Preschool': {},
        'School': {},
      },
      'LocalBusiness': {
        'AnimalShelter': {},
        'AutoMotiveBusiness': {
          'AutoBodyShop': {},
          'AutoDealer': {},
          'AutoPartsStore': {},
          'AutoRental': {},
          'AutoRepair': {},
          'AutoWash': {},
          'GasStation': {},
          'MotorcycleDealer': {},
          'MotorcycleRepair': {},
        },
        'ChildCare': {},
        'Dentist': {},
        'DryCleaningOrLaundry': {},
        'EmergencyService': {
          'FireStation': {},
          'Hospital': {},
          'PoliceStation': {},
        },
        'EmploymentAgency': {},
        'EntertainmentBusiness': {
          'AdultEntertainment': {},
          'AmusementPark': {},
          'ArtGallery': {},
          'Casino': {},
          'ComedyClub': {},
          'MovieTheater': {},
          'NightClub': {},
        },
        'FinancalService': {
          'AccountingService': {},
          'AutomatedTeller': {},
          'BankOrCreditUnion': {},
          'InsuranceAgency': {},
        },
        'FoodEstablishment': {
          'Bakery': {},
          'BarOrPub': {},
          'Brewery': {},
          'CafeOrCoffeeShop': {},
          'Distillery': {},
          'FastFoodRestaurant': {},
          'IceCreamShop': {},
          'Restaurant': {},
          'Winery': {},
        },
        'GovernmentOffice': {
          'PostOffice': {},
        },
        'HealthAndBeautyBusiness': {
          'BeautySalon': {},
          'DaySpa': {},
          'HairSalon': {},
          'HealthClub': {},
          'NailSalon': {},
          'TatooPalor': {},
        },
        'HomeAndConstructionBusiness': {
          'Electrician': {},
          'GeneralContractor': {},
          'HVACBusiness': {},
          'HousePainter': {},
          'Locksmith': {},
          'MovingCompany': {},
          'Plumber': {},
          'RoofingContractor': {},
        },
        'InternetCafe': {},
        'LegalService': {
          'Attorney': {},
          'Notary': {},
        },
        'Library': {},
        'LodgingBusiness': {
          'BedAndBreakfast': {},
          'Campground': {},
          'Hostel': {},
          'Hotel': {},
          'Motel': {},
          'Resort': {
            'SkiResort': {},
          },
          'VacationRental': {},
        },
        'MedicalBusiness': {
          'Dentist': {},
          'MedicalClinic': {},
          'Optician': {},
          'Pharmacy': {},
          'Physician': {},
        },
        'ProfessionalService': {},
        'RadioStation': {},
        'RealEstateAgent': {},
        'RecyclingCenter': {},
        'SelfStorage': {},
        'ShoppingCenter': {},
        'SportsActivityLocation': {
          'BowlingAlley': {},
          'ExerciseGym': {},
          'GolfCourse': {},
          'HealthClub': {},
          'PublicSwimmingPool': {},
          'SkiResort': {},
          'SportsClub': {},
          'StadiumOrArena': {},
          'TennisComplex': {},
        },
        'Store': {
          'AutoPartsStore': {},
          'BikeStore': {},
          'BookStore': {},
          'ClothingStore': {},
          'ComputerStore': {},
          'ConvenienceStore': {},
          'DepartmentStore': {},
          'ElectronicsStore': {},
          'Florist': {},
          'FurnitureStore': {},
          'GardenStore': {},
          'GroceryStore': {},
          'HardwareStore': {},
          'HobbyShop': {},
          'HomeGoodsStore': {},
          'JewelryStore': {},
          'LiquorStore': {},
          'MensClothingStore': {},
          'MobilePhoneStore': {},
          'MovieRentalStore': {},
          'MusicStore': {},
          'OfficeEquipmentStore': {},
          'OutletStore': {},
          'PawnShop': {},
          'PetStore': {},
          'ShoeStore': {},
          'SportingGoodsStore': {},
          'TireShop': {},
          'ToyStore': {},
        },
        'TelevisionStation': {},
        'TouristInformationCenter': {},
        'TravelAgency': {},
      },
      'MedicalOrganization': {
        'Dentist': {},
        'DiagnosticCenter': {},
        'Hospital': {},
        'MedicalClinic': {},
        'Pharmacy': {},
        'Physician': {},
        'VeterinaryCare': {},
      },
      'NewsMediaOrganization': {},
    },
    'Person': {
      'Patient': {},
    },
    'Place': {
      'Accommodation': {
        'Apartment': {},
        'CampingPitch': {},
        'House': {
          'SingleFamilyResidence': {},
        },
        'Room': {
          'HotelRoom': {},
          'MeetingRoom': {},
        },
        'Suite': {},
      },
      'AdministrativeArea': {
        'City': {},
        'County': {},
        'SchoolDistrict': {},
        'State': {},
      },
      'CivicStructure': {
        'Airport': {},
        'Aquarium': {},
        'Beach': {},
        'BoatTerminal': {},
        'Bridge': {},
        'BusStation': {},
        'BusStop': {},
        'Campground': {},
        'Cemetery': {},
        'Crematorium': {},
        'EducationalOrganization': {},
        'EventVenue': {},
        'FireStation': {},
        'GovernmentBuilding': {
          'CityHall': {},
          'Courthouse': {},
          'DefenceEstablishment': {},
          'Embassy': {},
          'LegislativeBuilding': {},
        },
        'Hospital': {},
        'MovieTheater': {},
        'Museum': {},
        'MusicVenue': {},
        'Park': {},
        'ParkingFacility': {},
        'PerformingArtsTheater': {},
        'PlaceOfWorship': {
          'BuddhistTemple': {},
          'Church': {
            'CatholicChurch': {},
          },
          'HinduTemple': {},
          'Mosque': {},
          'Synagogue': {},
        },
        'Playground': {},
        'PoliceStation': {},
        'PublicToilet': {},
        'RVPark': {},
        'StadiumOrArena': {},
        'SubwayStation': {},
        'TaxiStand': {},
        'TrainStation': {},
        'Zoo': {},
      },
      'Landform': {
        'BodyOfWater': {
          'Canal': {},
          'LakeBodyOfWater': {},
          'OceanBodyOfWater': {},
          'Pond': {},
          'Reservoir': {},
          'RiverBodyOfWater': {},
          'SeaBodyOfWater': {},
          'Waterfall': {},
        },
        'Continent': {},
        'Mountain': {},
        'Volcano': {},
      },
      'LocalBusiness': {},
      'Residence': {
        'ApartmentComplex': {},
        'GatedResidenceCommunity': {},
      },
      'TouristAttraction': {},
      'TouristDestination': {},
    },
    'Product': {
      'DietarySupplement': {},
      'Drug': {},
      'IndividualProduct': {},
      'ProductCollection': {},
      'ProductGroup': {},
      'ProductModel': {},
      'Vehicle': {
        'BusOrCoach': {},
        'Car': {},
        'Motorcycle': {},
        'MotorizedBicycle': {},
      },
    },
  },
};
