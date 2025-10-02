# SharedReviews User Guide

The SharedReviews Chrome Extension is a tool for sharing reviews with your friends and family with the opportunity to subscribe to reviews from organizations or individuals you follow.

## Limitations

Note that due to limitations on Chrome Extensions you will only be able to follow/add a few
hundred advisors at most. As such, the information provided to you 
is likely going to be relatively sparse,
but where you do have a review it may well be more interesting and informative than a review
shared by more conventional means from some individual unknown to you.

## First View of SharedReviews 

<img src="screenshots/popup.png" alt="Popup Image" width="400" align="middle">

* Reviews - Reviews aggregaged by type. For example a page could have multiple [Schema.org](https://schema.org/docs/full.html) object instance reviews along with multiple url-targeted reviews. You can hit green plus button to add your own review providing that you "own" one of your advisors. More on this below under adding your own advisor.
* Advisors - lists all of your advisors who are providing you reviews.
* Add Advisor - add another advisor, either by url, key or else by choosing a advisor reviewed by one of your current advisors.
* This Page - shows the [Schema.org](https://schema.org/docs/full.html) content for the page and the different options for the url.

Hit the blue plus button (next to "Shared Reviews") to open the extension in a side-panel specific to
the browser tab. Note that in the sidebar mode, the page changes as you click links and you get
the Feed view option. More on this below.

## Add Your First Advisor

The current version starts off empty, though that will likely change in the future. To get started,
add the [Sample Advisor](https://docs.google.com/spreadsheets/d/1SlPFZoXvgobFWEsbGoLiYq8P7x9oYZBqiJYHeKT7QIM/). This doesn't have very valuable reviews atm, but its just to get started.

Steps 1: Go to the Add Advisor tab

<img src="screenshots/add_advisor_blank.png" alt="Blank Add Advisor Image" width="400" align="middle">

Enter the url to the [Sample Advisor](https://docs.google.com/spreadsheets/d/1SlPFZoXvgobFWEsbGoLiYq8P7x9oYZBqiJYHeKT7QIM/): 

https://docs.google.com/spreadsheets/d/1SlPFZoXvgobFWEsbGoLiYq8P7x9oYZBqiJYHeKT7QIM/

<img src="screenshots/add_advisor.png" alt="Add Advisor Image" width="400" align="middle">

Note that the Green Plus button becomes active. Click that to add this advisor.
Note that your link has to be to a Google spreadsheet, one with tabs named I_Reviews, I_Output and I_Profile. It must also be readable by everyone with the link in order for the system to fetch it.

<img src="screenshots/add_sample_advisor.png" alt="Add Sample Advisor Image" width="400" align="middle">

Set your rating for this advisor, which is likely low since its just a sample advisor. Starts off as 0.0 as default. Can set to between 0 -> 5. Once you do that, you just need to check that you trust and
have verified the advisor, then hit Load. 

## Trust Advisors?

You should only be adding advisors you trust, just as you confirm when you add them. Treat the links
the advisors offer through their reviews (they can write markup) with caution. So, to reitereate,
this is not a tool to use with just anyone. If you follow a bad link or follow a bad suggestion,
the responsibility lies with you, the user.


## Modifiying Advisors

Heading over to the Advisor screen, you will now see the Sample Advisor. Note that this is after
expanding the view with the toogle on the left.

<img src="screenshots/advisor.png" alt="Blank Add Advisor Image" width="400" align="middle">

You see the review for the advisor along with a number of icons, including:
* the home icon - for clicking the advisors homepage if they have one.
* the compass icon - this is a link to the Advisor's Google sheet where you are pulling all their data from. Visit this link to see what else they reviewed.
* a person icon - use this to toggle whether you have edit access to this sheet per your Google login.  Will revist this when making your personal advisor.
* the sync icon - you can turn on/off automatic syncing of a feed. Likely want this on.
* single sync/refresh icon - use this to get a single sync. Note that if you mark the Advisor/sheet as belonging to you (the person icon mentioned just above), the refresh will not only bring the latest local copy to your browser, it will rebuild all the output in the sheet. This allows you to make your edits of your reviews (including deleting reviews) and your profile directly in the sheet with the updated contents getting reflected in the I_Output tab.
* another details toggle - gives details on this advisor, including their last updates and your last checks.

Additionally there is the Advisor Rating bar if you want to increase or decrease your confidence/rating of the advisor. Note that higher rated advisors will have their rating weighted more highly when calculating an aggregate rating.

## Accessing Reviews

Now that you have a [Sample Advisor](https://docs.google.com/spreadsheets/d/1SlPFZoXvgobFWEsbGoLiYq8P7x9oYZBqiJYHeKT7QIM/),
you can see a few sample reviews around the web. You can either click on the compass icon, which
is referenced in the section above. That will show you the Google Sheet which has all of its
reviews in the I_Reviews tab. If you click on the links, you should see review values show
up on the extension icon in the chrome header (pin the extension there if you haven't already).

Not listing the specific reviews here since the Sample Advisor reviews could change, but if you
click one link you may see something such as this:

<img src="screenshots/icon_numbers.png" alt="Icon Numbers Image" width="700" align="middle">

Clicking on the extension icon opens the popup where you can see more detail. For this example
we see two reviews:
* a review for the specific news article
* a review for a news organization

<img src="screenshots/reviews.png" alt="Reviews Image" width="400" align="middle">

The review key which surfaced the review is shown next to the type (newsartice and newsmediaorganization). Note that you may have multiple ways to surface a review for the same article, more on
that with schemas later. Also note that the numbers were rounded to the nearest integer, since
there is not much space to write numbers on the extension icon.

<img src="screenshots/review.png" alt="Review Image" width="400" align="middle">

Opening the review, we see the what could be the more extensive text for the review. Also, if there were more reviews with the same key, they would be aggregated together with a final score
that is weighted by your trust in each advisor. The review also captured some context to give
context, including an image of the papers logo, the name of the paper and its founding date. While
that might not be so necessary here in the popup case, where you visited the page and know
where you are. It applies more to the feed view, which surfaces in the sidepanel. This is the
easier way to see what is in the Sample Advisor.

## Feed View - Side Panel

To open the side panel, click the blue plus button at the top of the popup.

<img src="screenshots/blue_button.png" alt="Opening Side Panel Image" width="400" align="middle">

The side panel opens in the Feed tab. The other options are all there, but the Feed tab is only
present in the side panel. Note that the side panel is sticky to the browser tab you are on. It will
not go with you from tab to tab. That is because clicks on item in the feed change the tab rather
than opening the content in another tab as happens in the popup view.

<img src="screenshots/side_panel.png" alt="Side Panel Image" width="400" align="middle">

With this view of the [Sample Advisor's](https://docs.google.com/spreadsheets/d/1SlPFZoXvgobFWEsbGoLiYq8P7x9oYZBqiJYHeKT7QIM/)
reviews, you can open one for context and click its link to visit a page to which the review refers. Note that some reviews match many pages, so it will choose the first one listed in the review.

<img src="screenshots/side_review.png" alt="Side Panel Review Image" width="400" align="middle">

Here the link symbol appears right next to the type: newsmediaorganization. Clicking the link
will bring you to the newsarticle.

Note that you can filter your feed and tab through it view the controls at the top. Click the toggle
next to the number of Reviews to see a word jumble drawn from the content of reviews currently showing. You can filter the reviews, step through them as well as reset them.

<img src="screenshots/filter_box.png" alt="Side Panel Filter Box Image" width="400" align="middle">

If you applied the newsarticle option select here, only those reviews matching that type would show.

## Page Content

As you may have observed, we have more options when [Schema.org](https://schema.org/) data appears on the page.

<img src="screenshots/this_page.png" alt="This Page Image" width="400" align="middle">

You can check for this on any page via the "This Page" tab. If there is Schema.org data, you can view:
* key icon - just the content we use for keys
* info circle icon - all the content we pick up. Can include additional information beyond keys for giving context to the review.
* filled circle icon - this is the raw JSON_LD data from the page.
* transform icon - this shows which content from the raw LD-JSON that we would use for keys and additional information. Note that we don't have this filled for every [schema type](https://schema.org/docs/full.html), but we have it for certain base types which then apply to the schemas that inherit from it. Also note that there are other options for sharing Schema.org data in addition to JSON-LD.

You can always see the url content for the page. Note that you can match a given url multiple ways. Given https://x.y.com/product, you could match with any of:
* x.y.com/product
* x.y.com
* y.com/product
* y.com

You should select the context for which you mean to match, which is usually the most or least specific url.


## Your Own Advisor

You will need this to store and share your own reviews. Instead of basing this on the Sample Advisor which has a few sample reviews, we will base this on the 
[Default Advisor](https://docs.google.com/spreadsheets/d/1kYXliWfhCTHV6FKnpWQLk2JbLtlSrIaANn0uTihINpQ/edit?gid=725253062#gid=725253062).

Here are the steps:
* Make a copy of the [Default Advisor](https://docs.google.com/spreadsheets/d/1kYXliWfhCTHV6FKnpWQLk2JbLtlSrIaANn0uTihINpQ/edit?gid=725253062#gid=725253062)
* Change the name of the sheet if you like, but note that this is not used by Shared Reviews.
* Change the setting on the Profile tab to reflect you and your intent with these reviews.

<img src="screenshots/default_advisor.png" alt="Default Advisor Image" width="700" align="middle">

Settings:
* Consent - you need to grant permissions to share your reviews so that the extension can pull them in for folks.
* Directory Preference - indicate whether you would like to be included in a directory of Advisors (when this feature is added).
* Display Name - what is your name for this advisors/reviewer. Can be anything. Nothing is being checked here.
* Icon Option - a bit tricky but explained by the comments on the Icon Option, Icon Value fields. Basically choosing between a Material icon, your own self-supplied image url or a short text string.
* Icon Font, Icon Color, Icon Background - some color and font choices. You should see what you are setting in the G-6 cell (might be rendered slightly differently in the browser).
* Home Page - optional home page a user can click through to visit. Can be your facebook page or whatever page you think is more relevent.
* About - Describe your mission/intent with the reviews. Can use Markdown to add formatting, images and links. Search for Markdown to see what your options are here.
* Review Suffix/Review Prefix - Also in Markdown. You can add these optional fields if you are going to start or end each review with the same content, say a request to donate to some cause or to visit some site.

Once you have these, you just have to make the Google Sheet visible to the world at large. 

<img src="screenshots/share.png" alt="Share Button Image" width="700" align="middle">

Click the share button.

<img src="screenshots/share_settings.png" alt="Share Settings Image" width="700" align="middle">

Then grant "Anyone with the link" Viewer access. Give Viewer, not Editor access, or everyone will be able to write their reviews there. You might grant Comment access if you wish. The extension will not currently use it, but you could get feedback on your reviews.

Note that these options not be available if you have an administrated account which blocks this access.
Using a personal Google account should work.

Now add this Advisor as you did before up above. This time the url is the url to your self-owned
sheet. Either as you add it or after you add the Advisor, click the person icon to claim ownership
of it. The proof will be there when your reviews show up there.

Note that the description changes you made won't show up for the advisor until after the first
successful review is made. Later we may look to add an app script to make this easier, but
not for this first version.

Note that the contents of your sheet are now available to the public at large.

The contents of the shared Google sheet must conform with
[Google policies](https://transparency.google/intl/en_US/our-policies/product-terms/google-docs/). If
they don't, your sheet may be taken down.

## Adding Your Reviews

Once you are on a page with content you wish to review, either click on the popup or go to the Reviews tab on the side bar if that is up. Click the green plus button to add your review.

<img src="screenshots/add_review.png" alt="Add Review Image" width="700" align="middle">

* User button - select which of your advisors for whom you are adding the review. You can have as many as you can bother to maintain.
* Url - record the url or not. Note that you must either select a url or a type. Adding in the url is helpful even if reviewing a brand so that your followers have a url to click on from the feeds view.
* Type - present if there is a recognized type on the page. Selecting the type will grant you options
for each of the matching keys that were found on the page. Note that garbage keys can be an issue if the page has poor data quality.
* Rating - slide the bar to move your rating up or down.
* Title - the top level summary of this review. If you think of the Feed View case, its why one of your followers would or would not want to follow the link.
* Content - This is potentially longer and more descriptive content which can be written in markdown if you like (so it can include links, images, lists, etc). 
* Keywords - options keywords that can help users find it via filtering the feed.

When you click submit (allowed if you have the required elements for the review), the extension
will attempt to write the content of the review to your Google Sheet. You will need to have write
access to the sheet for this to work. This can also be a bit slow.

Also note that you will have to give access to the WebApps which enable you to write to your sheet and to refresh it. Later
this will be integrated into the user experience for the extension, but for now cut and paste the urls given in src/common/ServiceLinks.ts
for WEB_APP_REFRESH_URL and WEB_APP_URL. This will start a standard Google Script experience to give access to these two - for 
the moment - unverified WebApps. If you don't grant the permissions, you can still use other folks's sheets, but you won't be able
to update or refresh your own.

After writing the review, the extension will look to reload the incremental sheet update, but note that this may be mistimed and miss your update. If concerned, check the sheet. Being present there is
the source of truth.

## Removing Your Content

While later versions of the extension will likely allow you to delete reviews or remove consent directly 
in the extension interface, the current early version enables these features by having you directly edit
your profile and your reviews (in this case deleting them, but you can change ratings and other properties
as well) and then update the output data shared in the I_Output tab. You do this by first making your
changes in the sheet and then hitting the single sync/refresh button for the advisor as described
above in the Modifying Advisors section.

Note that sheets store each version of its state, so if your edits break something unexpectedly, you
can just [restore](https://support.google.com/docs/answer/190843) an earlier version of the sheet and hit refresh again.

If you remove consent and refresh, all data except for the id of the google sheet will be removed from other users
who are following you once their local data updates, which should happen every 5-10 minutes. If you restore
consent, they will once again pull your data.

If you remove consent and don't refresh, or if you delete the sheet, or change permissions so the sheet is no longer
public, then within 2 days the system will pick this up. They will see consent withdrawn and their local caches
will be reduced to just the id and the name. All other content will be wiped. If you restore the sheet (pull it
out of trash or make it public), they will see that within minutes if you refresh. Otherwise, their data will be
restored within 2 days.

If you remove/change reviews, users who are following you will see the latest state once their
local data updates. They will have no record of the previous state.

If you see differences between your sheet and the data in the extension, don't forget to
refresh the sheet.

## Remaining Issues

* Should have option to give type Advisor to sheets. Reviewed advisors should be option to select for advisors in the add addvisor tab.
* Calls to the WebApps used to spawn a popup from Google Scripts to approve the WebApps. Seems to no longer be working that way. Need to add check in refresh/add review calls for this case and prompt the user to approve the web apps before continuing. Also good to combine the webapps into a single webapp to reduce this work on the part of the user.
* Currently we just capture page info when we go to a new page. If we lack it for the current tab, we should query for it again.
* The extension background keep alive work around is not always working. Need to check into what is causing it to drop.
* need spinners on long refresh and add review calls
* errors in refresh and add review calls need to be surfaced better.
* Feeds in the sidebar view could be made nicer
* The UX in general needs improvement.
* Advisor pull for adding advisor pulls the base version. The incremental version if present may have changes that aren't getting reflected.
* The methods to keep the background script running appear to need a restart when returning to the browser after a break. Will see message that the background is not connected in the dev tool console window.
* Consent name should be switched to shared reviews from innernet.





